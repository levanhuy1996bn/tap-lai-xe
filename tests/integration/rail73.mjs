import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1366,height:860}});
const errors=[];
page.setDefaultTimeout(22000);
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
page.on('console',m=>{if(/Shader Error|WebGL: INVALID/.test(m.text()))errors.push(m.text())});
const click=name=>page.getByRole('button',{name,exact:true}).first().click();
try{
 await page.route(/\/src\/dat\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.rail73={car,route};');
   await r.fulfill({response,body});
 });
 await page.goto('http://localhost:5173/');
 await page.waitForFunction(()=>window.rail73);
 await page.locator('.drive-loading').waitFor({state:'hidden'});
 await click('Điện thoại');
 await click('Đường sắt');
 const board=page.locator('.rail-board');
 const time=async t=>{
   await page.evaluate(t=>{
     const {car}=rail73;
     car.datStartedAt=3600000+(t-car.datClock)*90000;
   },t);
   await page.waitForTimeout(650);
 };
 await time(39);
 await click('Xem ga giữa');
 await page.locator('.rail-view canvas').waitFor();
 await page.waitForTimeout(900);
 console.log(await board.innerText());
 assert.equal(await board.locator('[data-busy=true]').count(),2);
 await testShot(board,{path:'docs/phase-73/loop.jpg'});
 await board.getByRole('button',{name:/BT01/}).click();
 for(const [t,label] of [[16,'bridge'],[60,'tunnel'],[101,'coast']]){
   await time(t);
   await testShot(board,{path:'docs/phase-73/'+label+'.jpg'});
 }
 await click('Tắt camera');
 await click('GPS đến ga Bắc Thành');
 await board.waitFor({state:'hidden'});
 const queues=await page.evaluate(async()=>{
   const {datPoint,newDatRun}=await import('/src/dat.js');
   const {carFootprint}=await import('/src/driving.js');
   const {advanceDatTraffic}=await import('/src/dat-traffic.js');
   const {route}=rail73,site=route.railway[0],results=[];
   for(const clock of [0,80])for(const direction of [-1,1]){
     const {car}=newDatRun(route);
     const spec=car.datTraffic.find(b=>b.direction===direction&&b.vehicle.kind==='car'&&!b.vehicle.emergency);
     Object.assign(car,datPoint(route.main,site.at,site.width+12));
     car.datStartedAt=3600000;car.datClock=clock-10;
     car.datTraffic=[18,32].map(distance=>{
       const at=site.at-distance*direction,p=datPoint(route.main,at,direction*1.6);
       const bot={...spec,...p,at,active:true,outerLane:false,densityRank:0,speed:6,yaw:-p.angle-direction*Math.PI/2};
       bot.footprint=carFootprint(bot);return bot;
     });
     function step(n){for(let i=0;i<n;i++){car.datClock+=1/30;advanceDatTraffic(route,car,site.at,1/30)}}
     step(300);
     const stopped=car.datTraffic.every(b=>b.speed<.1&&(site.at-b.at)*direction>0);
     step(570);
     results.push({clock,direction,stopped,passed:car.datTraffic.every(b=>(b.at-site.at)*direction>0)});
   }
   return results;
 });
 console.log(queues);
 assert.ok(queues.every(q=>q.stopped&&q.passed));
 await page.goto('http://localhost:5173/tests/integration/pilot.html');
 await click('Bến xe');
 await click('Ga Hải Minh · Đường sắt');
 await click('Xem ga giữa');
 await page.locator('.rail-view canvas').waitFor();
 await page.waitForTimeout(600);
 await testShot(page,{path:'docs/phase-73/hai-minh.jpg'});
 await click('Đóng sơ đồ');
 assert.deepEqual(errors,[]);
}finally{await testShot(page,{path:'test-results/rail73.jpg'});await browser.close()}
