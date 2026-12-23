import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import {initialProfile} from '../../src/game/career.js';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1280,height:800}});
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
page.setDefaultTimeout(18000);
const click=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first().click();
try{
 await page.addInitScript(p=>localStorage.setItem('vdo:career:guest:1',JSON.stringify(p)),{...initialProfile(),vehicle:null,owned:[]});
 await page.route(/\/src\/dat\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.block76={car,route};');
   await r.fulfill({response,body});
 });
 await page.goto('http://localhost:5173/');
 await page.waitForFunction(()=>window.block76?.car.onFoot);
 await page.locator('.drive-loading').waitFor({state:'hidden'});
 const stats=await page.evaluate(async()=>{
   const {car,route}=window.block76;
   const {advanceNeighbors}=await import('/src/game/neighbors.js');
   const {spot,people,hour,day}=await import('/src/game/household.js');
   const anchor=Date.now(),start=7000000*day;
   const h={epoch:start-anchor,members:{0:{mask:1},2:{mask:1}},moves:{3:1},late:{1:true}};
   const p={home:'tile',driver_life:{household:h}};
   const sim={...car,trafficQuality:'ultra',residentContext:p,neighbors:[]};
   let max=0,frames=0,unique=true,bad=0;
   const times=[],original=Date.now;
   try{
     for(let j=0;j<168;j++){
       Date.now=()=>anchor+hour*j;
       if(j===50)p.home='grove';
       if(j===90)h.late[1]=false;
       const ids=new Set();
       for(const person of people){
         const pose=spot(route,p,person.id,Date.now());
         sim.onFoot={x:pose.x,z:pose.z+3};sim.nextNeighbors=0;
         const t=performance.now();advanceNeighbors(route,sim,0,false);times.push(performance.now()-t);
         max=Math.max(max,sim.neighbors.length);frames++;
         const active=sim.neighbors.filter(n=>n.resident);
         if(new Set(active.map(n=>n.id)).size!==active.length)unique=false;
         for(const n of active){
           const expected=spot(route,p,n.resident.id,Date.now());
           if(n.pose.x!==expected.x||n.pose.z!==expected.z)bad++;
           ids.add(n.resident.id);
         }
       }
       if(ids.size!==8)bad++;
     }
   }finally{Date.now=original}
   times.sort((a,b)=>a-b);
   const site=route.cityLots.find(s=>s.type==='flats');
   const {parkPoint}=await import('/src/game/parks.js');
   Object.assign(car.onFoot,parkPoint(site,0,9),{yaw:-site.angle,facing:-site.angle});
   car.residentContext={home:'room',driver_life:{household:{epoch:start-Date.now()}}};car.nextNeighbors=0;
   return {max,frames,unique,bad,p95:times[Math.floor(times.length*.95)],mean:times.reduce((a,b)=>a+b,0)/times.length};
 });
 console.log('Refresh ms',stats);
 assert.ok(stats.unique);assert.equal(stats.bad,0);
 await page.waitForFunction(()=>window.block76.car.neighbors?.filter(n=>n.resident).length>=6);
 await page.waitForTimeout(800);await testShot(page,{path:'docs/phase-76/flats.jpg'});
 const timing=await page.evaluate(async()=>{
   const dt=[];let last=performance.now();
   for(let i=0;i<100;i++){
     await new Promise(r=>requestAnimationFrame(r));const t=performance.now();
     if(i>=10)dt.push(t-last);last=t;
   }
   dt.sort((a,b)=>a-b);
   return {fps:90000/dt.reduce((a,b)=>a+b,0),p95:dt[85],count:window.block76.car.neighbors.length};
 });
 console.log('Rendered',timing);
 await page.evaluate(()=>{
   const {car}=window.block76;
   const n=car.neighbors.find(n=>n.resident?.id===3);
   Object.assign(car.onFoot,{x:n.pose.x,z:n.pose.z+1});
 });
 await page.getByText(/Trò chuyện · Bảo Nam/).first().waitFor();
 await page.keyboard.press('f');
 assert.equal(await page.getByLabel('Chọn cư dân').inputValue(),'3');
 assert.deepEqual(errors,[]);console.log('OK');
}catch(e){console.log((await page.locator('body').innerText()).slice(-400));throw e}
finally{await testShot(page,{path:'test-results/residents76.jpg'});await browser.close()}
