import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5622,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1366,height:880}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]+'tests/integration/sea-freight.html');
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const shot=async name=>{await page.waitForTimeout(650);await testShot(page,{path:'test-results/sea-freight-'+name+'.png'})};
  const skip=ms=>page.evaluate(ms=>{const previous=Date.now;Date.now=()=>previous()+ms},ms);
  await click('Vào cảng Hải Minh');
  await click('Cảng hàng hóa');
  await click('Ca vận tải biển');
  await click('Hàng nguy hiểm');
  const profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('trial')));
  const id=(await profile()).driver_life.seaFreight.id;
  const code='CT-'+id.replaceAll('-','').slice(0,12).toUpperCase();
  await click('Xếp bến HM03 · '+code);
  await click('Kiểm tra nhãn nguy hiểm và xác nhận khoang cách ly');
  await click('Tháo chốt rơ-moóc');
  await click('Sang phải →');
  await page.getByText(/Chưa an toàn/).waitFor();
  async function crane(direction){
    for(const k of ['Hạ móc','Khóa móc','Nâng móc',direction,'Hạ móc','Nhả móc'])await click(k);
  }
  await crane('Sang phải →');
  await page.reload();
  await shot('loaded');
  await click('Chằng hàng trên boong');
  for(const [dir,speed] of [['Đông',4],['Nam',10],['Đông',2]]){
    await click(dir);
    await click(speed+' kn');
    await click('Chạy chặng');
    if(speed===4){
      await click('Lưu và tạm dừng');
      await page.reload();
      await click('Tiếp tục hành trình đã lưu');
      await skip(11000);
      await click('Chuyển luồng sâu · VN02');
    }else await skip(13000);
  }
  await click('Buộc dây cập bến');
  await page.setViewportSize({width:390,height:844});
  await click('Tháo dây chằng');
  await crane('← Sang trái');
  await shot('delivery');
  await click('Ký nhận · '+code);
  const saved=await profile();
  assert.equal(saved.driver_life.freightReceipt.berth,'VN02');
  assert.equal(saved.balance,328000);
  assert.equal(saved.driver_life.freightReceipt.id,id);
  assert.deepEqual(errors,[]);
  console.log('Freight OK',browser.version());
}finally{await browser?.close();await server.close()}
