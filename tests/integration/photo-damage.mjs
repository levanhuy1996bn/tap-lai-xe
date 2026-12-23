import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5596,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(()=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',adaptive:false,autoGraphics:false,engineSound:true}));
  });
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([^;]+;/,"$&window.inspectRoad={car,route,startPhoto,view};")});
  });
  page.setDefaultTimeout(15000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.haiVan);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  await page.evaluate(async()=>{
    const {recordDent}=await import('/src/game/body-damage.js');
    const {car,startPhoto}=inspectRoad;
    Object.assign(car,{yaw:0,gear:'P',speed:0,hitSide:'right',damage:44});
    recordDent(car,null,0);
    Object.assign(car,{hitSide:'front',damage:78});
    recordDent(car,null,44);
    startPhoto();
  });
  const studio=page.locator('.photo-mode');
  await page.waitForFunction(()=>document.querySelector('.photo-stage canvas')?.width>0);
  const ratio=await studio.locator('canvas').evaluate(c=>c.width/c.height);
  await studio.getByText('Ngang thân xe').click();
  await studio.getByRole('slider',{name:'Xóa phông'}).press('Home');
  await page.waitForTimeout(850);
  await testShot(page,{path:'/tmp/damage57.png'});
  await studio.getByText('Sát mặt đường').click();
  await studio.getByLabel('Khung ảnh').selectOption({label:'Điện ảnh 2.39:1'});
  await page.waitForFunction(()=>{
    const c=document.querySelector('.photo-stage canvas');
    return Math.abs(c.width/c.height-2.39)<.01;
  });
  await testShot(page,{path:'/tmp/photo56.png'});
  const download=page.waitForEvent('download');
  await studio.getByText('Lưu ảnh JPG').click();
  assert.match((await download).suggestedFilename(),/jpg$/);
  await studio.getByLabel('Đặt lại camera').click();
  await page.waitForFunction(r=>{const c=document.querySelector('.photo-stage canvas');return Math.abs(c.width/c.height-r)<.01},ratio);
  await page.keyboard.press('Escape');
  await studio.waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);
  console.log('Photo and damage passed');
}finally{await browser?.close();await server.close()}
