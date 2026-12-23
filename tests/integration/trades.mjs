import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5605,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  p.setDefaultTimeout(18000);
  const errors=[];
  p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,550))});
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  const click=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  try{
    await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    const board=async()=>{
      await click('Điện thoại');
      await click('Việc làm');
    };
    await board();
    await p.setViewportSize({width:390,height:844});
    const {orderFor}=await import('../../src/game/service-shift.js');
    const {tradeName}=await import('../../src/game/trades.js');
    const shift=async()=>(await state()).driver_life.work.shift;
    for(const v of [2,3,4,5,6,7,7,8,9,10,11,11,12,13,14,15,16,17,18,19,5,19,2,20,21,22,23]){
      if(v===19){
        const stock=(await state()).driver_life.work.stock;
        await p.getByLabel('Hàng bán',{exact:true}).selectOption(stock[0]?'0':'2');
        await p.getByLabel('Nơi nhận',{exact:true}).selectOption(stock[0]?'0':'1');
        await p.locator('.supply-panel').scrollIntoViewIfNeeded();
        await testShot(p,{path:'test-results/stock87.png'});
      }
      const mode=[7,11].includes(v)&&(await state()).driver_life.work.skills[v]?1:0;
      await click(new RegExp('^'+tradeName(v)+' · '+(mode?'Ca sáng':'Học việc')));
      await p.locator('.shift-options').waitFor();
      for(let i=0;i<6*(1+mode);i++){
        if((v===4||v===11||v===19||v===22)&&i===3){await p.reload();await board()}
        const s=await shift();
        assert.equal(s.venue,v);
        const o=orderFor(s);
        if(i===4||i===7)await testShot(p,{path:'test-results/trade-'+v+'-'+i+'.png'});
        if(v===11&&s.step===5)assert.equal(await p.locator('.assignment-shots img').count(),2);
        await p.locator('.shift-options').getByRole('button',{name:o.options[o.answer],exact:true}).click();
        await p.waitForFunction(i=>{
          const s=JSON.parse(localStorage.getItem('vdo:career:guest:1')).driver_life.work.shift;
          return s.done*6+s.step===i+1;
        },i);
      }
      await click(/^Kết ca/);
      await p.getByLabel('Ngành',{exact:true}).waitFor();
      assert.equal((await state()).driver_life.work.review.stars,5);
    }
    const stock=(await state()).driver_life.work.stock;
    assert.deepEqual([stock[0],stock[1],stock[2],stock[3],stock[8]],[0,1,0,0,0]);
    await p.locator('.shift-orders:not(.career-paths) summary').click();
    assert.equal(await p.locator('.shift-orders:not(.career-paths) p').count(),3);
    const photos=await p.evaluate(async()=>{
      const {travelAlbum}=await import('/src/game/travel-album.js');
      const list=await travelAlbum(null,'list');
      return Promise.all(list.map(async p=>{
        const image=await createImageBitmap(p.image);
        return {key:p.assignment,ratio:image.width/image.height,bytes:p.image.size};
      }));
    });
    assert.equal(new Set(photos.map(p=>p.key)).size,6);
    assert.ok(photos.every(p=>p.bytes>500));
    for(const ratio of [1,16/9,4/5])assert.ok(photos.some(p=>Math.abs(p.ratio-ratio)<.02));
    assert.deepEqual(errors,[]);
  }catch(e){console.log(e.message.slice(0,450));console.log((await p.locator('body').innerText()).slice(-700));throw e}
}finally{await browser?.close();await server.close()}
