import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5620,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1366,height:880}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]+'tests/integration/captain.html');
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const shot=async name=>{await page.waitForTimeout(650);await testShot(page,{path:'test-results/captain-'+name+'.png'})};
  await click('Thuyền trưởng');
  await shot('contracts');
  for(const [i,code] of ['P1','E2','Y3'].entries()){
    if(i===1)await page.setViewportSize({width:390,height:844});
    await page.getByRole('button',{name:new RegExp(code)}).click();
    await click('Xác nhận thủy thủ');
    const board=page.getByRole('button',{name:/Kiểm vé/});
    await board.click();await board.click();
    await click('Rời bến HM01');
    await page.keyboard.press('w');
    await page.keyboard.press('w');
    await page.getByText(/Ga 2 ·/).waitFor();
    await shot(code);
    if(!i){
      await page.getByRole('button',{name:'Xác nhận điểm dẫn'}).click({timeout:45000});
      await page.getByText(/báo điểm 2/).waitFor();
    }
    await click('Bàn giao');
    await click('Xác nhận bàn giao');
  }
  assert.deepEqual(errors,[]);
  console.log('Captain OK',browser.version());
}finally{await browser?.close();await server.close()}
