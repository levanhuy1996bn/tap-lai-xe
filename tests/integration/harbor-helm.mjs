import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5619,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1366,height:880}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]+'tests/integration/harbor-helm.html');
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const shot=async name=>{await page.waitForTimeout(650);await testShot(page,{path:'test-results/helm-'+name+'.png'})};
  await click('Toàn cảng');
  await shot('map');
  for(const [name,id] of [['Tàu máy nhỏ','motor'],['Tàu khách','passenger']]){
    if(id==='passenger')await page.setViewportSize({width:390,height:844});
    await click('Tập lái · '+name);
    await shot(id);
    await click('Nhìn sau');
    await click('Căn lại góc');
    await click('Rời bến');
    await click('Neo tàu');
    await click('Rời bến');
    await page.keyboard.press('w');
    await page.getByText(/Ga 1 ·/).waitFor();
    await click('Đổi góc nhìn');
    await shot(id+'-bridge');
    await click('Đổi góc nhìn');
    await click('D · Phải');
    await page.keyboard.press('Space');
    await page.getByText(/Cập bến · .*Ga 0/).waitFor();
    await shot(id+'-dock');
    await click('Dừng');
    await click('Tiếp tục');
    await click('Tập lại');
    await click('Rời tập lái');
  }
  assert.deepEqual(errors,[]);
  console.log('Helm OK',browser.version());
}finally{await browser?.close();await server.close()}
