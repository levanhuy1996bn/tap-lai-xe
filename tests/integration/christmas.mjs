import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5612,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1440,height:960}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  const vigil=!!process.env.VIGIL;
  await page.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(Math.abs(this.buffer.duration-17.4)<.01)window.peal=true;
      if(Math.abs(this.buffer.duration-27.92)<.01)window.midnight=true;
      return start.apply(this,args);
    };
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',adaptive:false,autoGraphics:false,engineSound:true}));
  });
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([^;]+;/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  // Fixed camera for comparing the same facade at two times without the HUD.
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('camera.zoom = photo',`
      if(window.parishCamera){
        const bulbs=scene.getObjectByName('christmas-bulbs');
        if(bulbs)window.lightLevel=bulbs.material.uniforms.power.value;
        const {x,y,z,eye,aim}=window.parishCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x+(window.parishCamera.offset??0),y+aim,z+(window.parishCamera.depth??0));
        camera.fov=52;
      }
      camera.zoom = photo`)});
  });
  page.setDefaultTimeout(45000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
  const canvas=page.locator('.dat-viewport canvas[data-engine]').first();
  await page.keyboard.press('Shift');
  for(const id of ['anh-sao','an-binh','thien-an']){
    if(vigil){
      await page.evaluate(id=>{
        const {car,route}=inspectRoad;
        const site=route.churches.find(p=>p.id===id);
        window.peal=false;window.midnight=false;
        Object.assign(car,{x:site.x+310,z:site.z,yaw:0,speed:0,gear:'P',
          datStartedAt:Date.UTC(2026,11,24,13,45)-car.datClock*90000});
      },id);
      await page.waitForFunction(()=>window.peal&&!inspectRoad.car.parish);
    }
    async function shot(name,eye,aim,offset=0,depth=0,hour=20){
      await page.evaluate(({id,eye,aim,offset,depth,hour,vigil})=>{
        const {car,route}=inspectRoad;
        const {x,y,z}=route.churches.find(p=>p.id===id);
        window.parishCamera={x,y,z,eye,aim,offset,depth};
        Object.assign(car,{x:x+13,z:z+7.6,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,vigil?24:21,hour-7)-car.datClock*90000});
      },{id,eye,aim,offset,depth,hour,vigil});
      await page.waitForTimeout(1200);
      await testShot(canvas,{path:(vigil?'/tmp/vigil-':'/tmp/noel-')+id+'-'+name+'.png'});
      assert.equal(await page.evaluate(()=>window.lightLevel>0),hour===20);
    }
    const tall=id==='anh-sao';
    await shot('night',tall?[-5,9,39]:[-5,6,32],tall?13:7);
    await shot('court',[0,2.5,20],5.7);
    if(vigil){
      await page.evaluate(()=>{
        const {car}=inspectRoad;
        car.x=window.parishCamera.x+8;
        car.datStartedAt=Date.UTC(2026,11,24,17)-car.datClock*90000;
      });
      await page.waitForFunction(()=>window.midnight&&inspectRoad.car.liturgy.festive);
      await page.evaluate(()=>{window.parishCamera.eye=[0,2.4,-2.32];window.parishCamera.aim=2.1;window.parishCamera.depth=-18});
      await page.waitForTimeout(950);
      await testShot(canvas,{path:'/tmp/vigil-'+id+'-midnight.png'});
    }
    if(tall){
      await shot('day',[6,9,39],13,0,0,10);
      await shot('crib',[4.85,2.61,12.5],2.69,6.83,7.5);
    }
    console.log(id,'passed');
  }
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
