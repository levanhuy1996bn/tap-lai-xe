import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5597,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  p.setDefaultTimeout(12000);
  await p.addInitScript(()=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:116470000,owned:['xforce','vf3','bmw-330i','minibus'],xp:5000,station:0,vehicle:'xforce',paints:{},active:null,revision:2,history:Array.from({length:12},(_,i)=>({id:String(i),kind:"taxi",reward:225000+i*100,stars:i%6})),homes:location.pathname==='/gara'?['room']:['room','tile'],home:location.pathname==='/gara'?'room':'tile',estate:{rooms:{tile:{bed:0,desk:1,sofa:2,plant:3,lamp:4,rug:5}}}}));
    if(sessionStorage.getItem('bike'))localStorage.setItem('vdo:career:guest:1',JSON.stringify({
      balance:20000,owned:['dat-city-bike','vf3'],xp:5000,vehicle:'dat-city-bike',paints:{},active:null,
      revision:2,history:[],homes:['room'],home:'room'
    }));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',adaptive:false,autoGraphics:false}));
  });
  await p.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace('const session = useRef(car);','const session = useRef(car);window.personCar=car;window.testRoute=route;')});
  });
  await p.goto(server.resolvedUrls.local[0]);

  const button=name=>p.getByRole('button',{name,exact:true});
  const shot=async name=>{await p.waitForTimeout(450);await testShot(p,{path:'/tmp/world-'+name+'.png'})};
  try{

    await p.waitForFunction(()=>window.personCar);
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    assert.equal(await p.locator('.site-header').count(),0);
    assert.ok(await p.locator('.sim-expanded').evaluate(el=>el.clientHeight>=innerHeight-5));
    await p.keyboard.press('Escape');
    await button('GPS đến gara').click();
    await p.locator('.gps-distance').filter({hasText:'Gara của tôi'}).waitFor();
    await p.evaluate(()=>{
      window.lotCanvas=document.querySelector('.dat-viewport canvas');
      Object.assign(personCar,{x:354,z:-104,yaw:0,speed:0,engineOn:true,handbrake:false,gear:'D',belt:true});
    });
    await shot('lot');
    await p.keyboard.down('w');
    await p.waitForFunction(()=>personCar.z< -112);
    await p.keyboard.up('w');
    await p.keyboard.down('Space');
    await p.waitForFunction(()=>Math.abs(personCar.speed)<.03);
    await p.keyboard.up('Space');
    await p.keyboard.press('Enter');
    await p.waitForFunction(()=>!!personCar.onFoot);
    await p.waitForFunction(()=>testRoute.personalGarage.shutter.height>4.4);
    await shot('lot-walk');
    const move=async (key,until)=>{
      await p.keyboard.down(key);
      try{await p.waitForFunction(until)}finally{await p.keyboard.up(key)}
    };
    await move('a',()=>personCar.onFoot.x<349.3);
    await move('w',()=>personCar.onFoot.z< -121.55);
    await shot('lot-car');
    await p.locator('.lot-actions span').filter({hasText:'VF 3'}).waitFor();
    await p.keyboard.press('Enter');
    await p.waitForFunction(()=>personCar.vehicle.id==='vf3'&&!personCar.onFoot);
    await shot('lot-drive');
    assert.ok(await p.evaluate(()=>lotCanvas===document.querySelector('.dat-viewport canvas')&&Math.abs(personCar.x-349)<1));
    await p.keyboard.press('b');
    await p.keyboard.down('Space');
    await p.keyboard.press('d');
    await p.waitForFunction(()=>personCar.gear==='D');
    await p.keyboard.press('f');
    await p.keyboard.up('Space');
    await move('w',()=>personCar.z> -105);
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).vehicle),'vf3');
    await p.evaluate(()=>sessionStorage.setItem('bike','1'));
    await p.setViewportSize({width:390,height:844});
    await p.reload();
    await p.waitForFunction(()=>window.personCar?.onFoot?.bike);
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await button('Menu hành trình').click();
    await button('GPS đến gara').click();
    await p.locator('.gps-distance').filter({hasText:'Gara của tôi'}).waitFor();
    await p.evaluate(()=>Object.assign(personCar.onFoot,{x:354,z:-115,yaw:0,facing:0}));
    await button('Dựng xe').click();
    await p.waitForFunction(()=>personCar.parkedCycle&&!personCar.onFoot.bike);
    await shot('lot-bike');
    await move('a',()=>personCar.onFoot.x<349.3);
    await move('w',()=>personCar.onFoot.z< -121.55);
    await p.locator('.lot-actions span').filter({hasText:'VF 3'}).waitFor();
    await p.keyboard.press('Enter');
    await p.waitForFunction(()=>personCar.vehicle.id==='vf3'&&!personCar.onFoot);
    assert.deepEqual(errors,[]);
    console.log('Garage lot passed');
  }catch(e){
    console.log(await p.evaluate(()=>[document.body.innerText.slice(-400),personCar.x,personCar.z,personCar.onFoot?.x,personCar.onFoot?.z]));
    await shot('lot-failure');throw e;
  }
}finally{await browser?.close();await server.close()}
