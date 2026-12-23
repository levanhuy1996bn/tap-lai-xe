import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5294,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1300,height:940}});
  p.on('pageerror',console.error);
  p.setDefaultTimeout(14000);
  await p.addInitScript(()=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:2000000,owned:['xforce'],xp:500,station:0,vehicle:'xforce',paints:{},garage:{xforce:{energy:50}},active:null,revision:1,history:[],homes:['room'],home:'room'}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'high'}));
  });
  await p.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace('const session = useRef(car);','const session = useRef(car);window.car65=car;')});
  });
  await p.goto(new URL('/nghe-nghiep',server.resolvedUrls.local[0]).href);
  const button=name=>p.getByRole('button',{name}).first();
  try{
    await p.waitForFunction(()=>window.car65);
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    const move=(x,z,yaw)=>p.evaluate(o=>Object.assign(window.car65,o)&&true,{x,z,yaw,speed:0,gear:'P',handbrake:true});
    await move(127,-18,-2.37);
    await p.waitForTimeout(2000);
    await testShot(p,{path:'/tmp/tram65.png',clip:await p.locator('canvas').first().boundingBox()});
    await move(138.47,-2.28,-1.56);
    await p.keyboard.press('m');
    const svg=p.locator('.dat-map-stage > svg');
    await svg.hover();
    for(const delta of [9000,-9000]){
      for(let i=0;i<12;i++)await p.mouse.wheel(0,delta);
      await p.waitForTimeout(500);
      assert.equal(Number((await svg.getAttribute("viewBox")).split(" ")[2]),delta>0?1200:150);
    }
    await p.keyboard.press('Escape');
    await button('Bơm xăng').click();
    const input=p.locator('.fuel-meter input');
    await input.fill('22');
    assert.ok(await button('Còn chỗ cho').isDisabled());
    await input.fill('2.5');
    await button('Bơm 2,5 L').click();
    await button('Hủy bơm').click();
    assert.equal(await p.evaluate(()=>window.car65.energy),50);
    await button('5 L').click();
    await button('Bơm 5 L').click();
    await button('Đồng ý').click();
    await button('Đã bơm').waitFor();
    assert.ok(Math.abs(await p.evaluate(()=>window.car65.energy)*.42-26)<1e-6);
    await testShot(p,{path:'/tmp/meter65.png'});
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance),1910000);
  }catch(e){console.log((await p.locator('body').innerText()).slice(-700));throw e}
}finally{await browser?.close();await server.close()}
