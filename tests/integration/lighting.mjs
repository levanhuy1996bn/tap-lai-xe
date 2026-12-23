import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5553,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  for(const quality of ['high','normal','low']){
    const p=await browser.newPage({viewport:{width:1366,height:880}});
    p.setDefaultTimeout(20000);
    const errors=[];
    p.on('pageerror',e=>{console.log(e.message.slice(0,250));errors.push(e.message)});
    p.on('console',m=>{
      if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID|feedback loop/i.test(m.text())&&!errors.length){
        console.log(m.text().slice(-1200));errors.push(m.text());
      }
    });
    await p.addInitScript(q=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({
      quality:q,adaptive:false,autoGraphics:false,batterySaver:q==='low',showFps:true
    })),quality);
    await p.route('**/src/dat.jsx*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace('coldStart(next.car);',`coldStart(next.car);window.roadCar=next.car;
        window.place=(hour,top)=>{
          const pt=datPoint(top?next.route.pass.summit:next.route.pass.roads[2],top?1400:135);
          Object.assign(next.car,{x:pt.x,z:pt.z,yaw:-pt.angle-Math.PI/2,speed:0,
            datStartedAt:Date.UTC(2026,11,18)+(hour-7)*3600000-next.car.datClock*90000});
        };`)});
    });
    await p.goto(server.resolvedUrls.local[0]+'kham-pha/corsa-6s');
    await p.getByLabel('Thời tiết').first().selectOption('clear');
    await p.getByText('Ngoại thành · Đèo Mây').click();
    const canvas=p.locator('.dat-sim canvas').first();
    await canvas.waitFor();
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    const weather=value=>p.locator('.dat-weather-select').evaluate((el,v)=>{
      el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}));
    },value);
    for(const [name,hour,top,mode] of [
      ['forest',8,false,'clear'],['dawn',6.25,true,'clear'],['fog',9,true,'fog'],
      ['storm',15,false,'rain'],['night',22,false,'clear']
    ]){
      await weather(mode);
      await p.evaluate(([hour,top])=>window.place(hour,top),[hour,top]);
      await p.waitForTimeout(mode==='clear'&&name!=='night'?1700:3200);
      assert.deepEqual(errors,[]);
      assert.equal(await p.locator('.dat-weather-select').inputValue(),mode);
      await testShot(p,{path:'/tmp/light-'+quality+'-'+name+'.png',clip:await canvas.boundingBox()});
      console.log(quality,name,await p.locator('.frame-stats').first().evaluate(e=>e.dataset.p95));
    }
    assert.deepEqual(errors,[]);
    await p.close();
  }
}finally{await browser?.close();await server.close()}
