import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5601,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1440,height:960}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(()=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',adaptive:false,autoGraphics:false,engineSound:true}));
  });
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([^;]+;/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  for(const id of ['anh-sao','an-binh','thien-an']){
    if(id!=='anh-sao'){
      await page.reload();
      await page.waitForFunction(()=>window.inspectRoad?.route.churches);
      await page.locator('.drive-loading').waitFor({state:'hidden'});
    }
    await page.evaluate(id=>{
      const {car,route}=inspectRoad;
      window.church=route.churches.find(p=>p.id===id);
      Object.assign(car,{x:church.x+13,z:church.z+7.6,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,13)-car.datClock*90000});
    },id);
    await page.waitForTimeout(900);
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:church.x,z:church.z+2.5,yaw:0,facing:0}));
    await page.waitForTimeout(700);
    await page.keyboard.down('w');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.z<church.z-5.92);
    await page.keyboard.up('w');
    const shot=async name=>{
      await page.waitForTimeout(380);
      const style=await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'/tmp/'+id+'-'+name+'.png'});
      await style.evaluate(el=>el.remove());
    };
    await shot('nave');
    await page.evaluate(()=>{
      const {car}=inspectRoad;
      car.datStartedAt=Date.UTC(2026,11,21,3)-car.datClock*90000;
    });
    await shot('morning');
    await page.keyboard.down('d');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.x>church.x+1.06);
    await page.keyboard.up('d');
    await page.locator('.seat-button').filter({hasText:'Ngồi xuống'}).waitFor();
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.activity?.seat?.church);
    await shot('seat');
    await page.evaluate(()=>{const {car}=inspectRoad;car.datStartedAt=Date.UTC(2026,11,24,14)+(24.35-car.datClock)*90000});
    await page.locator('.sermon-caption').filter({hasText:'Anh chị em thân mến'}).waitFor();
    await testShot(page,{path:'/tmp/'+id+'-caption.png'});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot&&!inspectRoad.car.onFoot.activity);
    await page.locator('.seat-button').click();
    await page.waitForFunction(()=>inspectRoad.car.onFoot.activity?.seat?.church);
    await page.locator('.seat-button').click();
    await page.waitForFunction(()=>inspectRoad.car.onFoot&&!inspectRoad.car.onFoot.activity);
    await page.keyboard.down('a');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.x<church.x+.16);
    await page.keyboard.up('a');
    await page.keyboard.down('s');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.z>church.z+3);
    await page.keyboard.up('s');
    console.log(id,'passed');
  }
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
