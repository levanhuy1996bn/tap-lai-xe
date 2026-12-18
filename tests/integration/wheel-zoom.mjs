import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5556,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  for(const path of ['/kham-pha/corsa-6s','/#lai-tu-do/xforce']){
    const p=await browser.newPage({viewport:{width:1366,height:880}});
    p.setDefaultTimeout(14000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/src/simulator.jsx*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace('camera.updateProjectionMatrix();','camera.updateProjectionMatrix();window.cameraTest=camera;')});
    });
    await p.goto(new URL(path,server.resolvedUrls.local[0]).href);
    if(path.startsWith('/kham'))await p.getByText('Ngoại thành · Đèo Mây').click();
    await p.waitForFunction(()=>window.cameraTest?.zoom===1);
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    const rect=await p.locator('.viewport canvas').first().boundingBox();
    await p.mouse.move(rect.x+rect.width*.5,rect.y+rect.height*.5);
    const pose=()=>p.evaluate(()=>({pos:cameraTest.position.toArray(),dir:cameraTest.quaternion.toArray()}));
    const drag=async()=>{
      await p.mouse.down();
      await p.mouse.move(rect.x+rect.width*.75,rect.y+rect.height*.59,{steps:8});
      await p.mouse.up();
      await p.waitForTimeout(300);
    };
    const select=async label=>{
      if(await p.locator('.view-choices').isVisible())await p.locator('.view-choices').getByRole('button',{name:label,exact:true}).click();
      else await p.locator('.touch-view').selectOption({label});
      await p.evaluate(()=>document.activeElement.blur());
      await p.mouse.move(rect.x+rect.width*.5,rect.y+rect.height*.5);
      await p.waitForTimeout(350);
    };
    const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
    for(const label of ['Ghế lái','Sau xe']){
      await select(label);
      const before=await pose();
      await drag();
      const after=await pose();
      assert.ok(distance(before.dir,after.dir)>.35,label+' rotation');
      if(label==='Ghế lái')assert.ok(distance(before.pos,after.pos)<.1);
      else assert.ok(distance(before.pos,after.pos)>3);
      await p.mouse.dblclick(rect.x+rect.width*.5,rect.y+rect.height*.5);
      await p.waitForTimeout(250);
      assert.ok(distance(before.dir,(await pose()).dir)<.1,label+' reset');
    }
    const factor=()=>p.evaluate(()=>cameraTest.projectionMatrix.elements[5]);
    const original=await factor();
    await p.mouse.wheel(0,-100);
    await p.waitForFunction(()=>cameraTest.zoom>1.18);
    assert.ok(await factor()>original);
    if(path.startsWith('/kham')){
      await p.keyboard.press('m');
      const svg=p.locator('.dat-map-stage > svg');
      await svg.hover();
      const initial=await svg.getAttribute('viewBox');
      await p.mouse.wheel(0,-100);
      await p.waitForFunction(v=>document.querySelector('.dat-map-stage > svg').getAttribute('viewBox')!==v,initial);
      assert.ok(await p.evaluate(()=>cameraTest.zoom<1.21));
      await p.keyboard.press('Escape');
      await p.mouse.move(rect.x+rect.width*.5,rect.y+rect.height*.5);
    }
    for(let i=0;i<5;i++)await p.mouse.wheel(0,160);
    await p.waitForFunction(()=>cameraTest.zoom===.65);
    await p.keyboard.press('x');
    await p.waitForFunction(()=>cameraTest.zoom===1);
    assert.deepEqual(errors,[]);
    console.log(path,'zoom passed');
    await p.close();
  }
}finally{await browser?.close();await server.close()}
