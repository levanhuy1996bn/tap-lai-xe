import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
// Local Vite fixture: park the guest car beside the recipient to check the walking HUD.
const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
try{
const p=await b.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.setDefaultTimeout(30000);
await p.addInitScript(()=>localStorage.getItem('vdo:career:guest:1')||localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:5000000,road:{due:['red']},owned:['xforce','vf3'],xp:510,station:1,vehicle:'vf3',paints:{},active:{id:'tea',kind:'tea',status:'picked_up',start:1,end:0,since:Date.now()-600000,damage:0},revision:2,history:[],homes:['room'],home:'room'})));
await p.route('**/src/game/career.js*',async r=>{
const response=await r.fetch();
await r.fulfill({response,body:(await response.text()).replace('coldStart(run.car);','Object.assign(run.car,{x:drop.x-2,z:drop.z,yaw:drop.yaw});coldStart(run.car);')});
});
await p.addInitScript(saver=>{localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',showFps:true,batterySaver:saver,saverFps:24,swapPedals:saver,walkRight:saver,highContrast:saver,reduceMotion:saver,controlLayout:saver?'standard':'left',controlSize:saver?100:110}));},process.env.SAVER!=='0');
const base=new URL(process.env.VDO_URL||'http://127.0.0.1:5197');
assert(['localhost','127.0.0.1'].includes(base.hostname));
// Count allocations and disposals directly. Other textures stream in as the camera changes.
await p.route('**/src/simulator.jsx*',async r=>{
 const response=await r.fetch();
 await r.fulfill({response,body:(await response.text()).replace(/targets\[index\]\s*=\s*target;/,`
  targets[index] = target;
  window.liveMirrors=(window.liveMirrors??0)+1;
  target.addEventListener('dispose',()=>window.liveMirrors--);`)});
});
await p.goto(new URL('/nghe-nghiep/tiep-tuc',base).href);
await p.locator('.drive-loading').waitFor({state:'hidden'});
const hud=p.locator('.job-hud');
await hud.waitFor();
await p.waitForTimeout(1600);
console.log(await hud.innerText());
// A backgrounded tab must not keep producing frame reports.
await p.evaluate(()=>{
 Object.defineProperty(document,'hidden',{value:true,configurable:true});
 document.dispatchEvent(new Event('visibilitychange'));
});
await p.waitForTimeout(150);
await p.locator('.frame-stats').evaluate(el=>{el.textContent='paused'});
await p.waitForTimeout(1150);
assert.equal(await p.locator('.frame-stats').textContent(),'paused');
await p.evaluate(()=>{
 delete document.hidden;
 document.dispatchEvent(new Event('visibilitychange'));
});
await p.waitForFunction(()=>document.querySelector('.frame-stats')?.textContent.includes('×'));

// Returning to chase view should release the three mirror textures after the grace period.
if(process.env.SAVER==='1'){
 const mirrors=()=>p.evaluate(()=>window.liveMirrors);
 const cycle=p.locator('[data-camera]');
 const insideView=async tap=>{
   assert.equal(await cycle.getAttribute('data-camera'),'chase');
   for(const expected of ['overhead','side','front','cabin','driver']){
     if(tap)await cycle.tap();else await p.keyboard.press('x');
     await p.waitForFunction(v=>document.querySelector('[data-camera]')?.dataset.camera===v,expected);
   }
 };
 await insideView(false);
 await p.locator('.mirror-0').waitFor();
 await p.waitForFunction(()=>window.liveMirrors>0);
 const inside=await mirrors();
 await p.keyboard.press('x');
 await p.locator('.mirror-0').waitFor({state:'detached'});
 await p.waitForFunction(()=>window.liveMirrors===0);
 console.log('Mirror textures released',inside,await mirrors());
 await insideView(true);
 await p.locator('.mirror-0').waitFor();
 await p.waitForFunction(n=>window.liveMirrors===n,inside);
 await p.keyboard.press('x');
 await p.locator('.mirror-0').waitFor({state:'detached'});
}

// Exercise the real touch handlers with one finger still pressing the brake.
async function checkBrakes(){
  const touch=await p.context().newCDPSession(p);
  const pedal=p.locator('.compact-drive [data-pedal="brake"]');
  const parking=p.locator('.compact-parking');
  const send=(type,touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints});
  for(const [width,height] of [[320,640],[568,260],[640,320],[812,300],[390,670],[390,844],[844,390]]){
   await p.setViewportSize({width,height});
   await p.locator('.compact-sim').evaluate((frame,notch)=>{
     for(const [side,size] of Object.entries({left:44,right:44,bottom:21})){
       if(notch)frame.style.setProperty('--drive-'+side,size+'px');
       else frame.style.removeProperty('--drive-'+side);
     }
   },width===812);
   await p.waitForTimeout(350);
   if(process.env.VDO_SCREENSHOTS&&width>=390)
     await testShot(p,{path:process.env.VDO_SCREENSHOTS+'/'+(p.url().includes('lai-tu-do')?'yard':'city')+width+'.png'});
   const pedalBox=await pedal.boundingBox();
   const gas=await p.locator('.compact-drive [data-pedal="throttle"]').boundingBox();
   assert.equal(gas.x<pedalBox.x,process.env.SAVER!=='0','Pedal order '+width);
   assert.equal(await p.locator('.compact-sim').getAttribute('data-contrast'),String(process.env.SAVER!=='0'));
   assert(process.env.SAVER==='0'?pedalBox.x<width/2:pedalBox.x>width/2,'Pedal side '+width);
   const [home,meter]=await Promise.all(['.drive-home','.sensor'].map(sel=>p.locator(sel).boundingBox()));
   assert(home.width>=44&&home.height>=44&&home.x>=0&&home.y>=0&&home.x+home.width<=meter.x,JSON.stringify({home,meter}));
   for(const action of await p.locator('.sim-actions button:visible').all()){
     const box=await action.boundingBox();
     assert(box.y>=meter.y+meter.height||box.x>=meter.x+meter.width,JSON.stringify({width,meter,box}));
   }
   if(width>height){
     const toggle=p.locator('.compact-gear-toggle');
     await toggle.tap();
     await p.locator('.compact-drive .gears').waitFor();
     const rects=await p.locator('.compact-drive button,.compact-drive .touch-wheel,.drive-home,.sensor,.sim-actions button,.dat-map,.frame-stats,.gps-distance,.job-hud button,.world-status').evaluateAll(nodes=>
       nodes.filter(el=>el.getClientRects().length).map(el=>{
         const {left,right,top,bottom}=el.getBoundingClientRect();
         return {name:el.className||el.textContent,left,right,top,bottom};
       }));
     for(const [i,a] of rects.entries()){
       assert(a.left>=0&&a.right<=width&&a.top>=0&&a.bottom<=height,JSON.stringify({width,a}));
       for(const b of rects.slice(i+1))
         assert(a.left>=b.right||a.right<=b.left||a.top>=b.bottom||a.bottom<=b.top,JSON.stringify({width,a,b}));
     }
     await toggle.tap();
   }
   const [foot,hand]=await Promise.all([pedal.boundingBox(),parking.boundingBox()]);
   assert(hand.width>=44&&hand.height>=44&&hand.x>=0&&hand.y>=0&&hand.y+hand.height<=height);
   assert(Math.max(foot.x-hand.x-hand.width,hand.x-foot.x-foot.width)>65,JSON.stringify({width,foot,hand}));
   const centre=({x,y,width:w,height:h},id)=>({x:x+w/2,y:y+h/2,id});
   const left=centre(hand,2),right=centre(foot,1);
   for(const other of await p.locator('.compact-drive button:visible:not(.compact-parking),.compact-drive .touch-wheel:visible').all()){
     const box=await other.boundingBox();
     if(box)assert(hand.x>=box.x+box.width||hand.x+hand.width<=box.x||hand.y>=box.y+box.height||hand.y+hand.height<=box.y,await other.getAttribute('class'));
   }
   const initial=await parking.getAttribute('aria-pressed');
   await send('touchStart',[right]);
   for(const expected of [String(initial!=='true'),initial]){
     await send('touchStart',[right,left]);
     await p.waitForFunction(value=>document.querySelector('.compact-parking').getAttribute('aria-pressed')===value,expected);
     // CDP takes the contact being lifted here. Keep the brake contact down.
     await send('touchEnd',[left]);
     assert.equal(await pedal.getAttribute('data-pressed'),'true');
   }
   await send('touchEnd',[right]);
   await p.waitForFunction(()=>document.querySelector('.compact-drive [data-pedal="brake"]').dataset.pressed==='false');
   console.log('Brake held and parking toggled twice',width,height);
  }

  // Simulate visible browser bars without changing the layout viewport.
  await p.evaluate(()=>{
    Object.defineProperties(visualViewport,{height:{value:innerHeight-60,configurable:true},offsetTop:{value:20,configurable:true}});
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await p.waitForFunction(()=>{
    const frame=document.querySelector('.compact-sim').getBoundingClientRect();
    return frame.top===20&&frame.bottom===innerHeight-40;
  });
  await p.evaluate(()=>{
    delete visualViewport.height;
    delete visualViewport.offsetTop;
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await touch.detach();
}
await checkBrakes();
for(const [width,height] of [[320,640],[568,260]]){
 await p.setViewportSize({width,height});
 for(const [open,close] of [['Cài đặt mô phỏng','Đóng cài đặt'],['Điện thoại','Đóng điện thoại'],['Mở bản đồ khám phá','Đóng bản đồ']]){
   await p.getByRole('button',{name:open,exact:true}).tap();
   const button=p.getByRole('button',{name:close,exact:true});
   await button.waitFor();
   const box=await button.boundingBox();
   assert(box.width>=44&&box.height>=44&&box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height,JSON.stringify({close,width,box}));
   if(open==='Mở bản đồ khám phá'){
     const book=p.locator('.journey-book');
     await book.locator('summary').tap();
     await book.getByLabel('Tìm địa điểm').fill('tram xang');
     await book.getByText(/Trạm xăng/).first().waitFor();
     assert.equal(await book.getByRole('button',{name:'Bắt đầu'}).count(),0);
   }
   if(open==='Cài đặt mô phỏng'){
     const panel=p.locator('.driving-settings[open]');
     await panel.getByRole('button',{name:'Hiển thị và âm thanh',exact:true}).tap();
     await panel.locator('.device-summary').getByText(/GPU/).waitFor();
     const auto=panel.getByLabel('Tự chọn cấu hình theo thiết bị và pin');
     await auto.check();
     assert.ok(await panel.getByLabel('Chất lượng đồ họa').isDisabled());
     await auto.uncheck();
     await panel.getByRole('button',{name:'Camera',exact:true}).tap();
     const view=panel.getByLabel('Góc nhìn',{exact:true});
     for(const mode of ['rear','surround','chase']){
       await view.selectOption(mode);
       await p.waitForTimeout(200);
     }
     await panel.getByRole('button',{name:'Tiện ích xe'}).tap();
     const record=panel.getByLabel(/Camera hành trình/);
     if(width===320)await record.check();
     else{
       await panel.getByRole('button',{name:'Phát lại'}).tap();
       await panel.getByRole('button',{name:'Tạm dừng'}).tap();
       await record.uncheck();
     }
   }
   if(open==='Mở bản đồ khám phá'){
     assert.ok((await p.locator('.world-places').innerText()).includes('₫/1%'));
   }
   if(open==='Điện thoại'){
     const phone=p.locator('.career-phone[open]');
     const tap=name=>phone.getByRole('button',{name,exact:true}).tap();
     const apps=await phone.locator('.mobile-grid button').evaluateAll(a=>a.map(b=>b.getAttribute('aria-label')));
     assert.ok(apps.length>=28);
     assert.equal(new Set(apps).size,apps.length);
     assert.equal(await phone.locator('.phone-fast button').count(),5);
     for(const name of ['Túi đồ','Nhận khách','Giao thông','Nhạc trên xe']){
       assert.equal(await phone.getByRole('button',{name,exact:true}).count(),1);
     }
     assert.ok(await phone.locator('.mobile-body').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
     if(width===320){
       await p.waitForTimeout(200);
       await p.locator('.frame-stats').evaluate(el=>{el.textContent='phone-paused'});
       await p.waitForTimeout(1150);
       assert.equal(await p.locator('.frame-stats').textContent(),'phone-paused');
     }
     await tap('Ghim');
     await tap('Ngân hàng');
     await tap('Xong');
     const search=phone.getByLabel('Tìm ứng dụng');
     await search.fill('ngan hang');
     assert.equal(await phone.locator('.mobile-grid button').count(),1);
     await search.fill('');
     if(width===320)assert.equal(await phone.locator('.mobile-grid button').first().getAttribute('aria-label'),'Ngân hàng');
     await tap('Chìa khóa');
     await phone.getByText('Nháy đèn tìm xe').tap();
     await phone.locator('.vehicle-remote select').selectOption('jazz');
     await phone.locator('.vehicle-remote select').selectOption('off');
     await tap('Quay lại');
     await tap('Thời tiết');
     await phone.getByText('THỜI TIẾT TRONG GAME').waitFor();
     await tap('Quay lại');
     await tap('Tin nhắn');
     await phone.getByText('Tin nhắn bạn bè').tap();
     await phone.getByText(/Đăng nhập để thêm bạn/).waitFor();
     await tap('Quay lại');
     await phone.getByText('Tin nhắn bạn bè').waitFor();
     await tap('Quay lại');
     if(width===320){
       await tap('Giao thông');
       await phone.getByText('8/12 điểm').waitFor();
       await phone.getByText('Vượt đèn đỏ',{exact:true}).tap();
       await tap('Xác nhận');
       await phone.getByText('12/12 điểm').waitFor();
       await tap('Quay lại');
     }
     await tap('Cứu hộ');
     if(width===320){
       await phone.getByText('Uy tín · 100/100').waitFor();
       await phone.getByText('Mua bảo hiểm',{exact:true}).tap();
       await tap('Xác nhận');
       await p.locator('.trade-dialog').getByRole('button',{name:'Đồng ý'}).tap();
     }
     await phone.getByText(/Đã bảo hiểm/).waitFor();
     assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance),4935000);
     assert.ok(await phone.getByRole('button',{name:'GPS đến gara'}).isDisabled());
     await tap('Quay lại');
     await tap('Máy ảnh');
     await phone.locator('img').waitFor();
     assert.ok(await phone.locator('a[download]').evaluate(a=>a.href.startsWith('data:image/jpeg')));
     await tap('Chụp ảnh điện ảnh');
     const studio=p.getByRole('dialog',{name:'Chụp ảnh điện ảnh'});
     await studio.waitFor();
     await p.waitForFunction(()=>document.querySelector('.photo-stage canvas')?.width>0);
     const canvas=studio.locator('canvas');
     const pixels=()=>canvas.evaluate(c=>c.toDataURL('image/jpeg',.35));
     const initial=await pixels();
     assert.ok(initial.length>1800);
     await studio.getByLabel('Thời tiết ảnh').selectOption('snow');
     await studio.getByRole('slider',{name:'Xoay'}).press('Home');
     await p.waitForFunction(value=>document.querySelector('.photo-stage canvas').toDataURL('image/jpeg',.35)!==value,initial);
     const save=studio.getByText('Lưu ảnh JPG');
     const rect=await save.boundingBox();
     assert.ok(rect.height>=44&&rect.y+rect.height<=height+1);
     const [file]=await Promise.all([p.waitForEvent('download'),save.tap()]);
     assert.ok(file.suggestedFilename().endsWith('.jpg'));
     assert.equal(await file.failure(),null);
     await studio.getByRole('button',{name:'Thoát điện ảnh'}).tap();
     await phone.locator('img').waitFor();
     console.log('Phone navigation and camera passed',width,height);
   }
   await button.tap();
   await button.waitFor({state:'hidden'});
 }
}
await p.getByRole('button',{name:'Menu hành trình'}).tap();
await p.getByRole('button',{name:'Xuống xe',exact:true}).tap();
await p.locator('.foot-pad').waitFor();
const lastLeg=hud.getByRole('button',{name:/Đi vòng ·|Người nhận ·|Đã đến người nhận/});
await lastLeg.waitFor();
console.log('Walking guidance',await lastLeg.innerText());
for(const label of ['Khóa xe','Mở khóa']){
 await p.getByRole('button',{name:'Điện thoại',exact:true}).tap();
 const phone=p.locator('.career-phone[open]');
 await phone.getByRole('button',{name:'Chìa khóa',exact:true}).tap();
 await phone.getByRole('button',{name:label,exact:true}).tap();
 await phone.getByRole('button',{name:'Đóng điện thoại'}).tap();
 if(label==='Khóa xe'){
   await p.locator('.seat-button').tap();
   await p.getByText(/Xe đang khóa/).waitFor();
   assert(await p.locator('.foot-pad').isVisible());
 }
}
console.log('Remote key passed');
for(const [width,height] of [[568,260],[360,800],[800,360],[320,640],[640,320]]){
 await p.setViewportSize({width,height});
 await p.waitForTimeout(1800);
 const metrics=await p.evaluate(()=>{
   const rects=['.sim-actions .world-open','.foot-info','.dat-map','.job-hud','.foot-run','.foot-pad','.seat-button','.frame-stats'].map(name=>{
     const {left,right,top,bottom}=document.querySelector(name).getBoundingClientRect();
     return {name,left,right,top,bottom};
   });
   const stats=document.querySelector('.frame-stats');
   const {sceneMs,textures,geometries,pixels}=stats.dataset;
   return {rects,fps:stats.textContent,sceneMs:Number(sceneMs),textures:Number(textures),
     geometries:Number(geometries),pixels:Number(pixels),
     heapMiB:Math.round(performance.memory?.usedJSHeapSize/1048576),
     loadMs:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)};
 });
 const {rects,...stats}=metrics;
 console.log(width,height,stats);
 assert(stats.sceneMs>=0&&stats.textures>0&&stats.geometries>0&&stats.pixels>0,JSON.stringify(stats));
 assert.equal(rects.find(r=>r.name==='.foot-pad').left>rects.find(r=>r.name==='.foot-run').left,process.env.SAVER!=='0');
 if(process.env.SAVER==='1')assert(stats.pixels<=width*height*.75,JSON.stringify(stats));
 for(const [i,a] of rects.entries()){
   assert(a.left>=0 && a.right<=width && a.right>a.left && a.bottom>a.top,a.name);
   for(const b of rects.slice(i+1)){
     assert(a.left>=b.right||a.right<=b.left||a.top>=b.bottom||a.bottom<=b.top,JSON.stringify([a,b]));
   }
 }
}
const balance=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance);
const beforeReload=await balance();
await p.reload();
await p.locator('.job-hud').waitFor();
assert.equal(await balance(),beforeReload);
assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).active.kind),'tea');
if(process.env.SAVER!=='0'){
 // Legacy routes normalize to the active career without mounting a second renderer.
 const cdp=await p.context().newCDPSession(p);
 const canvas=await p.locator('.dat-viewport canvas').first().elementHandle();
 const count=await p.locator('canvas').count();
 for(const slug of ['lai-tu-do/manual','lai-tu-do/xforce','truong-lai']){
   await p.goto(new URL('/#'+slug,base).href);
   await p.waitForURL(u=>u.pathname==='/'&&!u.hash);
   assert.ok(await canvas.evaluate(el=>el.isConnected));
   assert.equal(await p.locator('canvas').count(),count);
   assert.equal(await balance(),beforeReload);
 }
 await p.waitForFunction(()=>document.querySelector('.frame-stats')?.textContent.includes('×'));
 const ms=Number(await p.locator('.frame-stats').getAttribute('data-scene-ms')??NaN);
 assert.ok(ms>=0&&ms<15000,'Career scene timeout '+ms);
 await p.route('**/empty-mobile-test',r=>r.fulfill({contentType:'text/html',body:'<title>Exit</title>'}));
 await p.goto(new URL('/empty-mobile-test',base).href);
 assert.equal(await p.locator('canvas').count(),0);
 await cdp.send('HeapProfiler.collectGarbage');
 console.log('Career reload',ms,'ms, after leaving',Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576),'MiB');
 await cdp.detach();
}
assert.deepEqual(errors,[]);
}finally{await b.close()}
