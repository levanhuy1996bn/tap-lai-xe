import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5614,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1440,height:960}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(()=>{
    const play=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(Math.abs(this.buffer?.duration-24)<.01)window.hymnPlayed=true;
      if(this.buffer?.duration>15&&Math.abs(this.buffer.duration-24)>.1)window.voicePlayed=this.buffer.duration;
      return play.apply(this,args);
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
        const {x,y,z,eye,aim}=window.parishCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x+(window.parishCamera.offset??0),y+aim,z+(window.parishCamera.depth??0));
        camera.fov=52;
      }
      camera.zoom = photo`)});
  });
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
  const canvas=page.locator('.dat-viewport canvas[data-engine]').first();
  await page.keyboard.press('Shift');
  for(const id of ['anh-sao','an-binh','thien-an']){
    await page.evaluate(id=>{
      const {car,route}=inspectRoad;
      const site=route.churches.find(s=>s.id===id);
      window.church=site;window.hymnPlayed=false;window.voicePlayed=0;
      Object.assign(car,{x:site.x+13,z:site.z+7.6,yaw:0,speed:0,gear:'P',datStartedAt:Date.UTC(2026,11,24,14)-car.datClock*90000});
    },id);
    await page.waitForFunction(()=>church.people?.length===12);
    async function shot(name,eye,offset,aim,depth){
      await page.evaluate(({eye,offset,aim,depth})=>{
        const {x,y,z}=church;
        window.parishCamera={x,y,z,eye,aim,offset,depth};
      },{eye,offset,aim,depth});
      await page.waitForTimeout(560);
      await testShot(canvas,{path:(process.env.PARISH_VISITORS?'test-results/phase-62.4/':'/tmp/')+'parish-'+id+'-'+name+'.png'});
    }
    if(process.env.PARISH_VISITORS){
      await page.waitForFunction(()=>church.phase>2&&church.phase<21);
      const a=await page.evaluate(()=>church.people.find(p=>p.stage==='seated'&&!p.hidden));
      assert.ok(a);
      await shot('visitors',[a.x+.54,1.65,a.z-1.9],a.x,1.22,a.z);
      console.log(id,'visitors',a.i,await page.evaluate(()=>church.phase));
      continue;
    }
    if(id==='anh-sao')await shot('entrance',[3,2.8,13],0,1.5,0);
    await page.evaluate(()=>{inspectRoad.car.x=church.x+8;inspectRoad.car.z=church.z+7.5});
    await shot('choir',[-2.18,2,-14.4],-3.26,1.65,-18.2);
    await page.waitForFunction(()=>window.hymnPlayed);
    await page.evaluate(async()=>{

      const {car,route}=inspectRoad;
      car.datStartedAt=Date.UTC(2026,11,24,14)+(26.65-car.datClock)*90000;
    });
    await shot('priest',[1.91,1.98,-16.24],2.78,1.87,-18.13);
    await page.waitForFunction(()=>window.voicePlayed>0);
    await shot('mass',[0,2.4,-2.32],0,2.1,-18);
    assert.equal(await page.evaluate(()=>church.people.filter(a=>a.sit===1).length),12);
    console.log(id,'passed');
  }
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
