import {testShot} from './media.mjs';
import {climateAtTime,hourMs} from '../../src/game/climate.js';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1366,height:860}});
page.setDefaultTimeout(40000);
const errors=[];
page.on('pageerror',e=>{console.log(e.stack.slice(0,450));errors.push(e.message)});
page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,600));if(/Shader Error|WebGL: INVALID/.test(m.text()))errors.push(m.text())}});
const base='http://localhost:5173/';
try{
  await page.route(/\/src\/dat\.jsx(\?|$)/,async r=>{
    const response=await r.fetch();
    const body=(await response.text()).replace(/const weather\s*=\s*climateModel.weather;/,'$& window.sky88=climateModel;');
    await r.fulfill({response,body});
  });
  await page.goto(base);
  await page.locator('canvas').first().waitFor();
  console.log(await page.title());
  await page.goto(base+'nghe-nghiep/tiep-tuc');
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  console.log((await page.locator('body').innerText()).slice(0,250));
  await page.getByRole('button',{name:'Điện thoại',exact:true}).first().click();
  await page.locator('.phone-sky').click();
  const c=page.locator('.climate-panel:visible').first();
  await c.getByRole('button',{name:'Đông',exact:true}).click();
  await c.getByText('Tuyết mùa đông toàn bản đồ').click();
  await c.getByText('Dự báo tự động 7 ngày').click();
  await testShot(page,{path:'docs/phase-88/phone.jpg'});
  console.log((await c.innerText()).slice(0,350));
  await c.getByRole('button',{name:'Xuân',exact:true}).click();
  await c.getByText(/Xuân ·/).first().waitFor();
  for(const test of ['rain','melt']){
    const region=await page.evaluate(()=>sky88.region);
    let ms=Date.UTC(2026,test==='rain'?5:11,1);
    for(let i=0;i<720;i++,ms+=hourMs){
      const sample=climateAtTime(ms,region,true);
      if(test==='rain'?sample.kind==='rain'&&sample.strength>.95:sample.cover>.3&&sample.cover<.75&&sample.kind!=='snow')break;
    }
    await page.evaluate(t=>sky88.seek(t),ms);
    await page.waitForFunction(t=>Math.abs(sky88.ms-t)<3600000,ms);
    await page.reload();
    await page.waitForFunction(()=>window.sky88?.solo);
    const result=await page.evaluate(()=>sky88.active);
    console.log(test,result.kind,result.cover,result.ms-ms);
    assert.ok(Math.abs(result.ms-ms)<hourMs);
    if(test==='rain')assert.equal(result.kind,'rain');
    else assert.ok(result.cover>0&&result.cover<1&&result.kind!=='snow');
  }
  assert.deepEqual(errors,[]);
}finally{await testShot(page,{path:'test-results/phone88.jpg'});await browser.close()}
