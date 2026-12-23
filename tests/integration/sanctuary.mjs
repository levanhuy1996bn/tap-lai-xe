import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5651,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1100,height:800}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(()=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',adaptive:false,autoGraphics:false,engineSound:true}));
  });
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([\s\S]*?\n  \}\);/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  // Fixed camera for comparing the same facade at ten sites without the HUD.
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('camera.zoom=photo',`
      if(window.parishCamera){
        const {x,y,z,eye,aim}=window.parishCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x+(window.offsetX||0),y+aim,z);
        camera.fov=49;
      }
      camera.zoom=photo`)});
  });
  page.setDefaultTimeout(60000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  const ids=await page.evaluate(()=>inspectRoad.route.churches.map(site=>site.id));
  assert.equal(ids.length,11);
  await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
  const shot=async name=>{
    await page.waitForTimeout(950);
    const canvas=await page.locator('.dat-viewport canvas[data-engine]').first().boundingBox();
    await testShot(page,{clip:canvas,
      path:'test-results/'+(process.env.SANCTUARY_DOCS||'phase-61.1')+'/'+name+'.jpg',quality:90});
    console.log(name);
  };
  await page.evaluate(()=>{
    const {car,route}=inspectRoad,site=route.churches[0];
    Object.assign(car,{x:site.x+14,z:site.z-31,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,3)-car.datClock*90000});
  });
  await page.waitForTimeout(1700);
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot);
  for(const id of ids){
    if(process.env.PARISHES&&!process.env.PARISHES.split(',').includes(id))continue;
    await page.evaluate(id=>{
      const {car,route}=inspectRoad;
      const site=route.churches.find(p=>p.id===id);
      Object.assign(car.onFoot,{x:site.x,z:site.z-9,yaw:0,facing:0});
      window.parishCamera={x:site.x,y:site.y,z:site.z-21,eye:[0,2.28,9.1],aim:3.49};
    },id);
    await page.waitForFunction(id=>inspectRoad.car.parish?.id===id,id);
    if(process.env.FINISHES){
      await page.evaluate(()=>{
        const {car}=inspectRoad,site=car.parish;
        window.offsetX=site.width-.4;
        Object.assign(parishCamera,{eye:[site.width-6,2.6,-.25],aim:(site.style??site.id)==='anh-sao'?4.3:3.05,z:site.z-7.65});
        car.datStartedAt=Date.UTC(2026,5,11,2)-car.datClock*90000;
      });
      await shot(id+'-glass');
      await page.evaluate(()=>{
        const site=inspectRoad.car.parish;
        inspectRoad.car.datStartedAt=Date.UTC(2026,5,11,1)-inspectRoad.car.datClock*90000;
        window.offsetX=0;
        Object.assign(parishCamera,{eye:[-.8,3.65,16],aim:1.32,z:site.z-18});
      });
      await shot(id+'-nave');
      continue;
    }
    if(process.env.CALENDAR){
      const scenes=id==='anh-sao'?[['advent',12,6,11],['passion',4,3,15],['pentecost',5,24,11],['ordinary',7,12,11],['easter',4,5,11]]:[[id,4,5,11]];
      for(const [name,m,d,h] of scenes){
        await page.evaluate(({m,d,h})=>{
          const {car}=inspectRoad;
          car.datStartedAt=Date.UTC(2026,m-1,d,h-7)+(137.5-car.datClock)*90000;
          Object.assign(parishCamera,{z:car.parish.z-19.5,eye:[.1,2.54,7.1],aim:2.02});
        },{m,d,h});
        await page.waitForFunction(()=>inspectRoad.car.parish?.mass&&inspectRoad.car.parish.time>=137);
        await shot(name);
        if(m===4&&d===5)assert.equal(await page.evaluate(()=>inspectRoad.car.liturgy.title),'Chúa nhật Phục sinh');
      }
      continue;
    }
    if(process.env.RESIDENTS){
      const shots=id==='anh-sao'?[['sister',17,-3.85,3.6],['flowers',9,-4.94,4],['helper',15,3.85,8],['priest',11,3.85,3.15]]:[[id,17,-3.85,3.6]];
      for(const [name,hour,x,z] of shots){
        await page.evaluate(({hour,x,z})=>{
          const {car}=inspectRoad,site=car.parish;
          car.datStartedAt=Date.UTC(2026,11,21,hour-7)-car.datClock*90000;
          Object.assign(car.onFoot,{x:site.x+x-Math.sign(x)*(hour===9?5:1.9),z:site.z+z+.6});
          Object.assign(parishCamera,{x:site.x+x,z:site.z+z,eye:[-Math.sign(x)*2.36,1.43,1.43],aim:1.03});
        },{hour,x,z});
        await page.waitForFunction(hour=>inspectRoad.car.parish.life?.actors[hour===11?0:hour===15?2:1].job,hour);
        if(hour===9){
          await page.waitForFunction(()=>inspectRoad.car.parish.life.actors[1].gait===0&&inspectRoad.car.parish.life.actors[1].job==='flowers');
          await page.evaluate(()=>{
            const site=inspectRoad.car.parish;
            Object.assign(parishCamera,{z:site.z+site.life.actors[1].z,eye:[.95,1.84,3.1]});
          });
        }
        await shot(name);
      }
      continue;
    }
    if(process.env.RITES){
      const scenes=id==='anh-sao'?[['entrance',9,-9,6],['reading',26,-18,6],['offering',131,-18,6],['host',137.5,-20,5.7],['cup',144,-20,5.7],['communion',157,-17,6],['dismissal',229,-7,6]]:[[id,137.5,-20,6]];
      for(const [name,time,z,d] of scenes){
        await page.evaluate(({time,z,d})=>{
          const {car}=inspectRoad,site=car.parish;
          window.riteTime=time;
          window.freezeRite??=setInterval(()=>{
            car.datStartedAt=Date.UTC(2026,11,21,11,0)+(window.riteTime-car.datClock)*90000;
          },16);
          Object.assign(car.onFoot,{x:site.x+5,z:site.z-9});
          Object.assign(parishCamera,{z:site.z+z,eye:[time===157?2.4:.42,2.1,d],aim:1.63});
        },{time,z,d});
        await shot(name);
        assert.ok(await page.evaluate(()=>inspectRoad.car.parish?.mass?.ritual));
      }
      continue;
    }
    await shot(id);
    if(process.env.SCULPTURE&&id==='anh-sao'){
      for(const side of [-1,1]){
        await page.evaluate(side=>{
          window.offsetX=side*3.74;
          Object.assign(parishCamera,{eye:[side*3.23,2.42,3.36],aim:2.34});
        },side);
        await shot(side<0?'joseph':'peter');
      }
      await page.evaluate(()=>{window.offsetX=0});
    }
    if(id==='anh-sao'){
      await page.evaluate(()=>Object.assign(parishCamera,{eye:[.46,4.3,5.3],aim:4.03}));
      await shot('cross');
      await page.evaluate(()=>Object.assign(parishCamera,{eye:[.22,5.03,1.71],aim:4.96}));
      await shot('detail');
      await page.evaluate(()=>{window.offsetX=-9.1;Object.assign(parishCamera,{eye:[-6.2,2.14,0],aim:2.14,z:parishCamera.z+9.74})});
      await shot('stations');
      if(process.env.SCULPTURE){
        await page.evaluate(()=>{
          const {car}=inspectRoad,site=car.parish;
          Object.assign(car.onFoot,{x:site.x,z:site.z-40});
          window.offsetX=0;
          Object.assign(parishCamera,{eye:[.47,5.53,4.3],aim:5.2,z:site.z-46});
        });
        await shot('mary');
      }
      await page.evaluate(()=>window.offsetX=0);
    }
  }
  if(process.env.CALENDAR){
    await page.evaluate(()=>{
      const {car}=inspectRoad,site=car.parish;
      Object.assign(car.onFoot,{x:site.x,z:site.z+2});
      car.datStartedAt=Date.UTC(2026,3,4,5)-car.datClock*90000;
    });
    await page.waitForFunction(()=>document.querySelector('.room-cue')?.textContent.includes('Canh thức Vượt Qua'));
    const durations=await page.evaluate(async()=>{
      const ctx=new OfflineAudioContext(1,24000,24000);
      const {selections}=await import('/src/game/season-readings.js');
      return Promise.all(Object.values(selections).flat().map(async cue=>{
        const res=await fetch('/audio/'+cue.file+'.wav');
        return (await ctx.decodeAudioData(await res.arrayBuffer())).duration;
      }));
    });
    assert.ok(durations.length===21&&durations.every(d=>d>1&&d<7));
    console.log('Calendar HUD and recordings',durations.length);
  }
  if(process.env.RESIDENTS){
    const durations=await page.evaluate(async()=>{
      const ctx=new OfflineAudioContext(1,24000,24000);
      const {greetings}=await import('/src/game/parish-life.js');
      return Promise.all(greetings.map(async(_,i)=>{
        const res=await fetch('/audio/parish-life/'+i+'.mp3');
        return (await ctx.decodeAudioData(await res.arrayBuffer())).duration;
      }));
    });
    assert.ok(durations.every(d=>d>1&&d<8));
    console.log('Decoded greetings',durations.length);
  }
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
