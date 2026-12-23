import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5631,hmr:false}});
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
  const shot=async name=>{await page.waitForTimeout(650);await testShot(page,{path:'test-results/carrier-duty-'+name+'.png'})};
  await click('Vào cảng Hải Minh');
  await click('Lịch và ca Hải Âu 71');
  await click('Chờ đến 13:00');
  await click('Về bến khách');
  assert.equal(await page.getByText('Tàu trung chuyển Hải Âu 71').count(),0);
  await click('Lịch và ca Hải Âu 71');
  await click('Nhận ca · Nhân viên boong');
  page.setDefaultTimeout(60000);
  await click('Hạ thang');
  const confirm=()=>page.getByRole('button',{name:/Xác nhận chặng/}).click();
  await confirm();
  const tow=page.getByText('Giữ để kéo về mũi');
  await tow.hover();await page.mouse.down();
  await page.getByText('Còn 0.0 m').waitFor();
  await page.mouse.up();await confirm();
  await click('Nâng thang');
  await page.getByRole('button',{name:/Bàn giao ca/}).click();
  await click('Nhận ca · Điều khiển tàu sân bay');
  for(let leg=1;leg<=3;leg++){
    await page.getByText('Điều khiển tàu sân bay · '+leg+'/3').waitFor();
    await click('Ga 12 m/s');
    let rudder='Giữa',braking=false;
    const hud=page.locator('.hm-port section b');
    const done=page.getByRole('button',{name:leg===3?/Bàn giao ca/:/Xác nhận chặng/});
    const deadline=Date.now()+90000;
    while(!await done.isEnabled()){
      assert.ok(Date.now()<deadline,await hud.innerText());
      const [,distance,bearing]=(await hud.innerText()).split(' · ');
      if(leg===3&&parseFloat(distance)<=46&&!braking){
        await click('Ga 0 m/s');braking=true;
      }
      const dir=bearing.includes('°')&&parseInt(bearing.split(' ')[1])>=4?bearing.split(' ')[0]:'Giữa';
      if(dir!==rudder){await click(dir);rudder=dir}
      await page.waitForTimeout(120);
    }
    if(leg===1)await shot('helm');
    await done.click();
  }
  await click('Nhận ca · Hướng dẫn viên');
  await click('Lên tàu ra Hải Âu 71');
  await click('Giới thiệu thang nâng và khoang chứa');
  await click('Boong bay');
  await shot('group');
  await click('Hướng dẫn đi trong vạch an toàn');
  await click('Đài quan sát');
  await click('Giới thiệu đảo chỉ huy và toàn cảnh boong');
  await click('Đón tàu về Hải Minh');
  await click('Kiểm đủ hai khách · Bàn giao ca');
  await page.getByText(/Đã bàn giao/).waitFor();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.trial).balance),313000);
  assert.deepEqual(errors,[]);
  console.log('Duty OK',browser.version());
}finally{await browser?.close();await server.close()}
