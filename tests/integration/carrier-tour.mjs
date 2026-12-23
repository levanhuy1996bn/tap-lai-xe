import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5630,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1366,height:880}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]+'tests/integration/bay-trip.html');
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const shot=async name=>{await page.waitForTimeout(650);await testShot(page,{path:'test-results/carrier-tour-'+name+'.png'})};
  await click('Vào cảng Hải Minh');
  await click('Tàu trung chuyển Hải Âu 71');
  await click('Lên tàu ra Hải Âu 71');
  await shot('out');
  const wait=name=>page.getByRole('button',{name,exact:true}).waitFor({timeout:90000});
  await wait('Khoang chứa');
  for(const name of ['Khoang chứa','Boong bay','Đài quan sát']){
    await click(name);
    await page.keyboard.down('d');await page.waitForTimeout(600);await page.keyboard.up('d');
    await shot('stop-'+name);
    await click('Chụp ảnh lưu niệm');
    await page.getByRole('status').filter({hasText:'Đã lưu vào Máy ảnh → Album · Hải Âu 71 · '+name}).waitFor();
    await click('Góc nhìn · Chân dung');
  }
  const photos=await page.evaluate(async()=>{
    const {travelAlbum}=await import('/src/game/travel-album.js');
    return (await travelAlbum(null,'list')).map(p=>[p.image.type,p.image.size]);
  });
  assert.equal(photos.length,3);
  assert.ok(photos.every(([type,size])=>type==='image/jpeg'&&size>10000));
  await page.setViewportSize({width:390,height:844});
  await shot('mobile');
  await click('Đón tàu về Hải Minh');
  await wait('Lên bờ tại Hải Minh');
  await click('Lên bờ tại Hải Minh');
  await wait('Tàu trung chuyển Hải Âu 71');
  assert.deepEqual(errors,[]);
  console.log('Carrier OK',browser.version(),photos);
}finally{await browser?.close();await server.close()}
