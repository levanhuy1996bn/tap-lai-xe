import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5649,hmr:false}});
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
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([^;]+;/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  // Fixed camera for comparing the same facade at ten sites without the HUD.
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('camera.zoom = photo',`
      if(window.parishCamera){
        const {x,y,z,eye,aim}=window.parishCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x,y+aim,z);
        camera.fov=64;
      }
      camera.zoom = photo`)});
  });
  page.setDefaultTimeout(60000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  const ids=await page.evaluate(()=>inspectRoad.route.churches.map(site=>site.id));
  assert.equal(ids.length,10);
  await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
  const shot=async name=>{
    await page.waitForTimeout(950);
    const canvas=await page.locator('.dat-viewport canvas[data-engine]').first().boundingBox();
    await page.screenshot({clip:canvas,
      path:(process.env.ROOMS?'test-results/phase-61.5/':'test-results/phase-60.4/')+name+'.jpg',quality:90});
    console.log(name);
  };
  if(!process.env.INTERIOR&&!process.env.ROOMS)for(const [i,id] of ids.entries()){
    if(process.env.PARISHES&&!process.env.PARISHES.split(',').includes(id))continue;
    await page.evaluate(({id,i})=>{
      const {car,route}=inspectRoad;
      const site=route.churches.find(p=>p.id===id);
      const {x,z}=site.houses[i%2];
      window.parishCamera={x,y:site.y,z,eye:[-8,8,28],aim:5.1};
      Object.assign(car,{x:x+9,z:z+18,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,2)-car.datClock*90000});
    },{id,i});
    await shot(id);
  }

  await page.evaluate(()=>{
    const {car,route}=inspectRoad;
    const h=route.churches[0].houses[0];
    window.house=h;
    window.parishCamera=null;
    Object.assign(car,{x:h.x+8,z:h.z+15,yaw:0,gear:'P',speed:0});
  });
  // Let the streamed district and input handlers settle after moving the test car.
  await page.waitForFunction(()=>Math.abs(inspectRoad.car.x-house.x-8)<1&&Math.abs(inspectRoad.car.speed)<.05);
  await page.waitForTimeout(1800);
  await page.keyboard.down('Enter');
  await page.waitForTimeout(150);
  await page.keyboard.up('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot);
  await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:house.x,z:house.z+8.5,yaw:0,facing:0}));
  await page.keyboard.down('w');
  await page.waitForFunction(()=>inspectRoad.car.onFoot.z<house.z+.5);
  await page.keyboard.up('w');
  await shot('stairs');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>inspectRoad.car.onFoot.z<house.z-4.6);
  await page.keyboard.up('w');
  assert.ok(await page.evaluate(()=>inspectRoad.car.onFoot.upperHouse===house.key));
  await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:house.x-6,z:house.z+3.6,yaw:Math.PI/2,facing:Math.PI/2}));
  if(process.env.ROOMS){
    for(const [id,index] of ids.map((id,i)=>[id,i])){
      const scenes=index?[[id,0,4,8.8]]:[['classroom',0,4,8.8],['office',0,0,9],['choir',0,6,9.2],['kitchen',1,3,10.7],['chapel',1,6,20.4],['meal',1,1,12]];
      for(const [name,building,n,hour] of scenes){
        await page.evaluate(({id,building,n,hour})=>{
          const {car,route}=inspectRoad;
          const site=route.churches.find(c=>c.id===id),h=site.houses[building],r=h.rooms[n];
          window.house=h;
          car.datStartedAt=Date.UTC(2026,11,21,0)+(hour-7)*3600000-car.datClock*90000;
          Object.assign(car.onFoot,{x:h.x+2.8*r.side,z:h.z+r.z,upperHouse:r.level?h.key:undefined});
          window.parishCamera={x:h.x+r.side*(h.half-2.8),y:site.y+r.level*4,z:h.z+r.z,eye:[-r.side*(h.half-7.18),2.38,2.66],aim:1.16};
        },{id,building,n,hour});
        await page.waitForFunction(n=>house.occupants?.some(a=>a.room===house.rooms[n]),n);
        await shot(name);
      }
    }
  }else await shot('classroom');
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
