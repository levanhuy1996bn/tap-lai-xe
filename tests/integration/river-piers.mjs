import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5613,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  p.setDefaultTimeout(35000);
  const errors=[];
  p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,550))});
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  const click=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  try{
    await p.route('**/src/dat.jsx*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace('const session = useRef(car);','const session = useRef(car);window.mallRun=run;window.mallGoal=selectedWaypoint;')});
    });
    await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
    await p.waitForFunction(()=>window.mallRun);
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await click('Dựng xe tại bến');
    assert.ok(await p.evaluate(()=>{
      const {route,car}=mallRun;
      Object.assign(car.onFoot,{x:-336,z:409,yaw:-.53,facing:-.53});
      for(let z=390;z<=411;z+=.25)if(route.terrainAt(-325,z)>-.62)return false;
      return route.heightAt(-325,390)>3.72;
    }));
    await p.waitForTimeout(1800);
    await testShot(p,{path:'test-results/river-inlet.png'});
    for(const side of [-1,1]){
      const bank=side<0?'west':'east';
      await p.evaluate(side=>{
        const {car}=mallRun;
        car.datStartedAt=4*3600000-car.datClock*90000;
        Object.assign(car.onFoot,{x:-325+side*55,z:499.5,yaw:side*Math.PI/2,facing:side*Math.PI/2});
      },side);
      await p.waitForTimeout(900);
      const walk=async(key,limit)=>{
        await p.keyboard.down(key);
        try{
          await p.waitForFunction(([key,limit])=>{
            const d=Math.abs(mallRun.car.onFoot.x+325);
            return key==='w'?d<=limit:d>=limit;
          },[key,limit]);
        }finally{await p.keyboard.up(key)}
      };
      await walk('w',47);
      await testShot(p,{path:'test-results/river-'+bank+'.png'});
      await click(/F · Xem giờ đò ngang/);
      await p.getByText(side<0?/Đầu ngày 06h00/:/Đầu ngày 06h15/).waitFor();
      await testShot(p,{path:'test-results/river-board-'+bank+'.png'});
      await click('Rời bảng giờ');
      await walk('w',31.5);
      await p.waitForTimeout(500);
      await testShot(p,{path:'test-results/river-deck-'+bank+'.png'});
      await walk('s',51);
      console.log(bank,'OK');
    }
    assert.deepEqual(errors,[]);
  }catch(e){
    console.log(await p.evaluate(()=>{const p=window.mallRun?.car.onFoot;return [p?.x,p?.z,p?.yaw]}));
    console.log((await p.locator('body').innerText()).slice(-480));
    throw e;
  }
}finally{await browser?.close();await server.close()}
