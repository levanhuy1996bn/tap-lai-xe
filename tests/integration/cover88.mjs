import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import {initialProfile} from '../../src/game/career.js';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome'});
const base='http://localhost:5173/',out='test-results/cover88/';
mkdirSync(out,{recursive:true});
const page=await browser.newPage({viewport:{width:1024,height:640}});
const errors=[],rows=[];
page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
page.on('console',m=>{if(/Shader Error|WebGL: INVALID/.test(m.text()))errors.push(m.text().slice(0,200))});
try{
await page.addInitScript(profile=>{
 localStorage.setItem('vdo:career:guest:1',JSON.stringify(profile));
 localStorage.setItem('vdo:weather-mode',JSON.stringify(location.search.includes('snow')?'snow':'rain'));
},{...initialProfile(),vehicle:'xforce',owned:['xforce']});
await page.route(/\/src\/(dat|simulator)\.jsx(\?|$)/,async r=>{
 const response=await r.fetch();
 const body=(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.drive={car,route,setView,climateModel};')
 .replace(/const inNave\s*=/,'window.world=scene; $&');
 await r.fulfill({response,body});
});
await page.goto(base);
await page.waitForFunction(()=>window.drive&&window.world);
await page.locator('.drive-loading').waitFor({state:'hidden'});
for(const weather of ['rain','snow']){
 await page.evaluate(w=>drive.climateModel.select(w),weather);
 await page.waitForFunction(w=>drive.climateModel.weather===w,weather);
 for(const place of ['roof','cabin','tunnel','portal','outside']){
  await page.evaluate(place=>{
    const {car,route,setView}=drive;
    const site=route.places.find(p=>p.kind==='energy');
    const a=site.angle;
    const pos=place==='roof'?[site.x-3.8*site.direction*Math.sin(a),site.z+3.8*site.direction*Math.cos(a),-a]:place==='tunnel'?[730,-798,-Math.PI/2]:place==='portal'?[835,-798,-Math.PI/2]:[-389,246,-Math.PI/2];
    Object.assign(car,{x:pos[0],z:pos[1],yaw:pos[2],gear:'P',handbrake:true,speed:0});
    setView(place==='cabin'?'cabin':'chase');
  },place);
  await page.waitForTimeout(1300);
  const row=await page.evaluate(({weather,place})=>{
    const {car,route}=drive,p=world.getObjectByName('local-'+weather),site=route.places.find(p=>p.kind==='energy');
    const g=p.geometry,a=g.attributes.position;
    let leaks=0,outside=0,blocked=0;
    for(let i=0;i<Math.min(g.drawRange.count,a.count);i+=weather==='rain'?2:1){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      if(y<0){blocked++;continue}
      const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
      if(place==='portal'&&x+p.position.x<840&&Math.abs(z+p.position.z+800)<10)leaks++;
      if(place==='cabin'&&y<2.2&&Math.abs(x*c-z*s)<1.25&&Math.abs(x*s+z*c)<2.8)leaks++;
      if(place==='roof'){
        const dx=x+p.position.x-site.x,dz=z+p.position.z-site.z;
        if(y<6.8&&Math.abs(dx*c-dz*s)<8.5&&Math.abs((dz*c+dx*s)*site.direction-3.8)<5.4)leaks++;
      }
      outside++;
    }
    return {weather,place,visible:p.visible,shade:car.roads?.shade,blocked,outside,leaks};
  },{weather,place});
  console.log(row);rows.push(row);
  await testShot(page,{path:out+weather+'-'+place+'.jpg'});
 }
}
for(const weather of ['rain','snow'])for(const role of ['passenger','pilot']){
 await page.goto(base+'tests/integration/cover88.html?'+weather+'&'+role);
 await page.waitForFunction(()=>window.sky);
 for(const f of [0,.5,1]){
  await page.evaluate(f=>window.progress=f,f);
  await page.waitForTimeout(450);
  const row=await page.evaluate(()=>({visible:sky.visible,opacity:sky.material.opacity}));
  rows.push({weather,role,f,...row});console.log(weather,role,f,row);
  await testShot(page,{path:out+weather+'-'+role+f+'.jpg'});
 }
}
writeFileSync(out+'checks.json',JSON.stringify(rows,null,2));
assert.deepEqual(errors,[]);
for(const r of rows){
 assert.equal(r.visible,r.role?r.f!==.5:r.place!=='tunnel');
 if(r.place&&r.visible){assert.equal(r.leaks,0);assert.ok(r.outside>0)}
 if(['roof','portal'].includes(r.place))assert.ok(r.blocked>0);
}
}finally{await browser.close()}
