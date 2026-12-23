import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5551,hmr:false}});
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
      await r.fulfill({response,body:(await response.text()).replace('coldStart(next.car);','coldStart(next.car);window.roadCar=next.car;')});
    });
    await p.goto(server.resolvedUrls.local[0]+'kham-pha/corsa-6s');
    await p.getByLabel('Thời tiết').first().selectOption('clear');
    await p.getByPlaceholder('Để trống để tạo ngẫu nhiên').fill('release-30');
    await p.getByText('Bắt đầu khám phá',{exact:true}).click();
    const canvas=p.locator('.dat-sim canvas').first();
    await canvas.waitFor();
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    const weather=value=>p.locator('.dat-weather-select').evaluate((el,v)=>{
      el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}));
    },value);
    const shot=async name=>{
      assert.deepEqual(errors,[]);
      await testShot(p,{path:'/tmp/asphalt-'+quality+'-'+name+'.png',clip:await canvas.boundingBox()});
      console.log(quality,name,await p.evaluate(()=>window.roadCar.roadWet),await p.locator('.frame-stats').first().evaluate(e=>e.dataset.p95));
    };
    await p.waitForTimeout(1300);
    assert.equal(await p.evaluate(()=>window.roadCar.roadWet),0);
    await shot('dry');
    await weather('rain');
    await p.waitForFunction(()=>window.roadCar.roadWet>.93);
    await shot('rain');
    await weather('clear');
    await p.waitForFunction(()=>window.roadCar.roadWet<.8);
    assert.ok(await p.evaluate(()=>window.roadCar.roadWet>.6));
    await shot('drying');
    if(quality==='high'){
      await weather('snow');
      await p.waitForTimeout(600);
      await weather('rain');
      await p.waitForTimeout(800);
    }
    assert.deepEqual(errors,[]);
    await p.close();
  }
}finally{await browser?.close();await server.close()}
