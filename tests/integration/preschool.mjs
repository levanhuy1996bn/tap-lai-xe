import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5651,hmr:false}});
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
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([\s\S]*?\n  \}\);/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  // Fixed camera for comparing the same facade at ten sites without the HUD.
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('camera.zoom=photo',`
      if(window.parishCamera){
        const {x,y,z,eye,aim}=window.parishCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x,y+aim,z);
        camera.fov=64;
      }
      camera.zoom=photo`)});
  });
  page.setDefaultTimeout(60000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  const ids=await page.evaluate(()=>inspectRoad.route.churches.map(site=>site.id));
  assert.equal(ids.length,11);
  await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
  const shot=async name=>{
    await page.waitForTimeout(950);
    const canvas=await page.locator('.dat-viewport canvas[data-engine]').first().boundingBox();
    await testShot(page,{clip:canvas,
      path:(process.env.FAMILIES?'test-results/phase-61.7/':'test-results/phase-60.5/')+name+'.jpg',quality:90});
    console.log(name);
  };
  if(process.env.FAMILIES){
    for(const id of ids){
      const shots=id==='anh-sao'?[['door',5,-8,17,[-4,2.5,-4]],['gate',15,0,10,[-1,1.68,-4]],['bike',9,-8,21,[2,2.4,4]],['class',27,-8,-2,[1,1.9,3]],['pickup',37,-.5,6,[1,1.7,3.7]],['leave',55,-10,21,[-4,2.3,-3.8]]]:[[id,15,0,10,[-1,1.68,-4]]];
      for(const [name,t,u,v,eye] of shots){
        if(process.env.SCENE&&name!==process.env.SCENE)continue;
        await page.evaluate(({id,name,t,u,v,eye})=>{
          const {car,route}=inspectRoad,site=route.churches.find(p=>p.id===id);
          const x=site.x+64,z=site.z-42;
          window.parishCamera={x:x+u,y:0,z:z+v,eye,aim:1.02};
          window.moment=(['pickup','leave'].includes(name)?Date.UTC(2026,11,21,9):Date.UTC(2026,11,20,23,30))+t*90000;
          Object.assign(car,{x:x+13,z:z+25,yaw:0,gear:'P',speed:0,datStartedAt:moment-car.datClock*90000});
          window.keep??=setInterval(()=>car.datStartedAt=moment-car.datClock*90000,16);
        },{id,name,t,u,v,eye});
        await shot(name);
        assert.ok(await page.evaluate(id=>inspectRoad.route.churches.find(p=>p.id===id)
          .familyCars.some(v=>v.visible&&v.pair?.vehicle),id));
      }
    }
    assert.deepEqual(errors,[]);
  }else{
  for(const id of ids){
    if(process.env.PARISHES&&!process.env.PARISHES.split(',').includes(id))continue;
    await page.evaluate(id=>{
      const {car,route}=inspectRoad;
      const site=route.churches.find(p=>p.id===id),x=site.x+64,z=site.z-42;
      window.parishCamera={x,y:site.y,z,eye:[-4,7.4,21],aim:1.67};
      Object.assign(car,{x:x+13,z:z+19,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,1,8)-car.datClock*90000});
    },id);
    await shot(id);
  }
  for(const [name,eye,aim,hour,minute] of [
    ['play',[1,2.6,10.2],1.2,1,10],['pickup',[4,4.1,21],1.33,9,26],
    ['class',[0,1.86,-.5],1.03,3,0]
  ]){
    await page.evaluate(({name,eye,aim,hour,minute})=>{
      const {car}=inspectRoad;
      car.datStartedAt=Date.UTC(2026,11,21,hour,minute)-car.datClock*90000;
      const p=parishCamera;
      const h=inspectRoad.route.churches.find(c=>c.id==='kito-vua');
      p.x=h.x+64;p.z=h.z-42;
      car.x=p.x+13;car.z=p.z+19;
      if(name==='class'){p.z-=5;eye[2]+=5}
      if(name==='pickup'){p.z+=10;eye[2]-=10}
      if(name==='play'){p.x+=5;p.z+=5;eye[2]-=5}
      Object.assign(p,{eye,aim});
    },{name,eye,aim,hour,minute});
    await shot(name);
  }
  await page.evaluate(()=>{
    const {car,route}=inspectRoad;
    const site=route.churches.find(c=>c.id==='kito-vua');
    window.school={x:site.x+64,z:site.z-42};
    window.parishCamera=null;
    Object.assign(car,{x:school.x+7,z:school.z+17,yaw:0,gear:'P',speed:0});
  });
  await page.waitForTimeout(1600);
  await page.keyboard.down('Enter');
  await page.waitForTimeout(150);
  await page.keyboard.up('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot);
  await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:school.x,z:school.z+12,yaw:0,facing:0}));
  await page.keyboard.down('w');
  await page.waitForFunction(()=>inspectRoad.car.onFoot.z<school.z-1.5);
  await page.keyboard.up('w');
  await shot('walk');
  assert.deepEqual(errors,[]);
  }
}finally{await browser?.close();await server.close()}
