import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{host:'127.0.0.1',port:5284,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  for(const quality of ['high','ultra','low']){
    const p=await browser.newPage({viewport:{width:1320,height:890}});
    p.setDefaultTimeout(18000);
    const errors=[],files=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/.test(m.text()))errors.push(m.text())});
    p.on('request',r=>{if(/\/strada\/.*\.(png|car)$/.test(r.url()))files.push(r.url().split('/').pop())});
    await p.addInitScript(quality=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({
      quality,autoGraphics:false,adaptive:false,batterySaver:quality==='low',showFps:true
    })),quality);
    await p.route('**/src/strada/reflection.js*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace(/gl\.render\(scene,\s*cube\.children\[face\]\);/,`
        gl.render(scene, cube.children[face]);
        if(body.visible)throw Error('Self reflection');
        (window.reflectionFaces??=[]).push(face);
      `)});
    });
    await p.route('**/src/dat.jsx*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace('coldStart(next.car);',`
        coldStart(next.car);
        window.car52=next.car;window.stations52=next.route.pass.stations;
        const pt=datPoint(next.route.pass.summit,1400);
        Object.assign(next.car,{x:pt.x,z:pt.z,yaw:-pt.angle-Math.PI/2,speed:0});`)});
    });
    await p.goto(server.resolvedUrls.local[0]+'kham-pha/'+(quality==='ultra'?'xforce':'corsa-6s'));
    await p.getByLabel('Thời tiết').first().selectOption('rain');
    await p.getByText('Ngoại thành · Đèo Mây').click();
    await p.locator('.dat-sim canvas').first().waitFor();
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await p.waitForTimeout(2700);
    const faces=await p.evaluate(()=>window.reflectionFaces??[]);
    console.log('Reflection faces',faces.length,errors[0]?.slice(-700));
    assert.deepEqual(faces.slice(0,6),quality!=='low'?[0,1,2,3,4,5]:[]);
    const canvas=p.locator('.dat-sim canvas').first();
    await testShot(p,{path:'/tmp/strada53-'+quality+'.png',clip:await canvas.boundingBox()});
    console.log(quality,files,errors.slice(0,1),await p.locator('.frame-stats').first().evaluate(e=>({...e.dataset})));
    assert.deepEqual(errors,[]);
    assert.deepEqual(files.sort(),quality==='ultra'?['bark.png','schist.png']:quality==='high'?['0.car','bark.png','beads.png','schist.png']:['0-lite.car']);
    if(quality==='high'){
      await p.evaluate(()=>window.car52.energy=1);
      await p.keyboard.press('m');
      const suggestion=p.locator('.fuel-route');
      assert.match(await suggestion.innerText(),/Có thể thiếu/);
      await suggestion.click();
      await p.evaluate(()=>window.car52.energy=0);
      await p.getByRole('button',{name:/Tiếp xăng tại chỗ/}).click();
      assert.equal(await p.evaluate(()=>window.car52.energy),15);
      await p.evaluate(()=>{
        const {x,z,angle:a}=window.stations52[0];
        Object.assign(window.car52,{x:x-4*Math.cos(a)-.65*Math.sin(a),z:z-4*Math.sin(a)+.65*Math.cos(a),
          yaw:-a-Math.PI/2,speed:0,gear:'P',handbrake:true});
      });
      await p.getByRole('button',{name:/Bơm xăng/}).first().click();
      await p.getByRole('button',{name:'5 L',exact:true}).click();
      await p.getByRole('button',{name:/Bơm 5 L/}).click();
      await p.locator('.fuel-meter').waitFor({state:'hidden'});
      assert.equal(await p.evaluate(()=>window.car52.energy),15+5/64*100);
      assert.deepEqual(errors,[]);
    }
    await p.close();
  }
}finally{await browser?.close();await server.close()}
