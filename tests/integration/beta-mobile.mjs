import assert from 'node:assert/strict';
import {chromium} from 'playwright';
// Local Vite fixture: park the guest car beside the recipient to check the walking HUD.
const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
try{
const p=await b.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.setDefaultTimeout(8500);
await p.addInitScript(()=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:5000000,owned:['xforce','vf3'],xp:510,station:1,vehicle:'vf3',paints:{},active:{id:'tea',kind:'tea',status:'picked_up',start:1,end:0,since:Date.now()-600000,damage:0},revision:2,history:[],homes:['room'],home:'room'})));
await p.route('**/src/game/career.js*',async r=>{
const response=await r.fetch();
await r.fulfill({response,body:(await response.text()).replace('coldStart(run.car);','Object.assign(run.car,{x:drop.x-2,z:drop.z,yaw:drop.yaw});coldStart(run.car);')});
});
await p.addInitScript(saver=>{localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',showFps:true,batterySaver:saver}));},process.env.SAVER!=='0');
const base=new URL(process.env.VDO_URL||'http://127.0.0.1:5197');
assert(['localhost','127.0.0.1'].includes(base.hostname));
await p.goto(new URL('/#nghe-nghiep',base).href);
await p.getByText('Tiếp tục',{exact:true}).first().click();
const hud=p.locator('.job-hud');
await hud.waitFor();
await p.waitForTimeout(1600);
console.log(await hud.innerText());

// Exercise the real touch handlers with one finger still pressing the brake.
async function checkBrakes(){
  const touch=await p.context().newCDPSession(p);
  const pedal=p.locator('.compact-drive [data-pedal="brake"]');
  const parking=p.locator('.compact-parking');
  const send=(type,touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints});
  for(const [width,height] of [[320,640],[640,320],[390,844],[844,390]]){
   await p.setViewportSize({width,height});
   await p.waitForTimeout(350);
   if(process.env.VDO_SCREENSHOTS&&height>=390&&width>=390)
     await p.screenshot({path:process.env.VDO_SCREENSHOTS+'/'+(p.url().includes('lai-tu-do')?'yard':'city')+width+'.png'});
   const [foot,hand]=await Promise.all([pedal.boundingBox(),parking.boundingBox()]);
   assert(hand.width>=44&&hand.height>=44&&hand.x>=0&&hand.y>=0&&hand.y+hand.height<=height);
   assert(hand.x+hand.width<foot.x-65,JSON.stringify({width,foot,hand}));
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

  await touch.detach();
}
await checkBrakes();
await p.locator('.seat-button').tap();
await p.locator('.foot-pad').waitFor();
for(const [width,height] of [[360,800],[800,360],[320,640],[640,320]]){
 await p.setViewportSize({width,height});
 await p.waitForTimeout(1800);
 const metrics=await p.evaluate(()=>{
   const rects=['.foot-info','.dat-map','.job-hud','.foot-run','.foot-pad','.seat-button','.frame-stats'].map(name=>{
     const {left,right,top,bottom}=document.querySelector(name).getBoundingClientRect();
     return {name,left,right,top,bottom};
   });
   return {rects,fps:document.querySelector('.frame-stats').textContent,
     heapMiB:Math.round(performance.memory?.usedJSHeapSize/1048576),
     loadMs:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)};
 });
 const {rects,...stats}=metrics;
 console.log(width,height,stats);
 for(const [i,a] of rects.entries()){
   assert(a.left>=0 && a.right<=width && a.right>a.left && a.bottom>a.top,a.name);
   for(const b of rects.slice(i+1)){
     assert(a.left>=b.right||a.right<=b.left||a.top>=b.bottom||a.bottom<=b.top,JSON.stringify([a,b]));
   }
 }
}
if(process.env.SAVER!=='0'){
 await p.goto(new URL('/#lai-tu-do/manual',base).href);
 await p.locator('.compact-parking').waitFor();
 await checkBrakes();
}
assert.deepEqual(errors,[]);
}finally{await b.close()}
