import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5593,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  p.setDefaultTimeout(12000);
  await p.addInitScript(()=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:1164700,owned:['xforce'],xp:900,station:0,vehicle:'xforce',paints:{},active:null,revision:2,history:[],homes:['room','tile'],home:'tile',estate:{rooms:{tile:{bed:0,desk:1,sofa:2,plant:3,lamp:4,rug:5}}}}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',adaptive:false,autoGraphics:false}));
  });
  await p.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace('const session = useRef(car);','const session = useRef(car);window.personCar=car;')});
  });
  await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep');
  const button=name=>p.getByRole('button',{name,exact:true});
  const shot=async name=>{await p.waitForTimeout(450);await p.screenshot({path:'/tmp/home-'+name+'.png'})};
  try{
    await button('Hành trình của tôi').click();
    await p.waitForFunction(()=>window.personCar);
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await p.keyboard.press('Enter');
    await p.waitForFunction(()=>!!personCar.onFoot);
    const move=async(key,axis,value,dir)=>{
      await p.keyboard.down(key);
      try{await p.waitForFunction(([a,v,d])=>d*(personCar.onFoot[a]-v)>0,[axis,value,dir],{timeout:6500})}
      finally{await p.keyboard.up(key)}
    };
    await move('w','z',-108.32,1);
    await move('d','x',386.95,-1);
    await p.evaluate(()=>personCar.onFoot.yaw=0);
    await shot('door');
    await move('w','z',-111.77,-1);
    await button('Cài đặt nhà').waitFor();
    await shot('inside');
    await button('Cài đặt nhà').click();
    await button('Sân xe và nâng cấp gara').click();
    await p.getByText('Sân xe · 3 chỗ').waitFor();
    await p.setViewportSize({width:390,height:844});
    await button('Cài đặt nhà').click();
    await shot('settings');
    assert.ok(await p.locator('.house-options').evaluate(e=>e.getBoundingClientRect().right<=innerWidth));
    await p.keyboard.press('Escape');
    await p.setViewportSize({width:1366,height:880});
    await button('Quay lại').click();
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await button('Cài đặt nhà').waitFor();
    await move('s','z',-108.36,1);
    await button('Cài đặt nhà').waitFor({state:'hidden'});
    await shot('outside');
    assert.deepEqual(errors,[]);
    console.log('Walk home passed');
  }catch(e){
    console.log(await p.evaluate(()=>[personCar?.onFoot?.x,personCar?.onFoot?.z,document.body.innerText.slice(-500)]));
    await shot('failure');throw e;
  }
}finally{await browser?.close();await server.close()}
