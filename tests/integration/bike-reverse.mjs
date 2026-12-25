import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';

const server=await createServer({server:{host:'127.0.0.1',port:5206,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(15000);
  await page.addInitScript(()=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({
    balance:74040,owned:['xforce','dat-scooter'],xp:900,station:1,vehicle:'dat-scooter',
    paints:{},active:null,revision:2,history:[],homes:['room'],home:'room'
  })));
  page.on('pageerror',e=>console.error(e.message));
  await page.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({arrowPad:true})));
  await page.goto(new URL('/#nghe-nghiep',server.resolvedUrls.local[0]).href);

  const down=page.getByRole('button',{name:/Phanh rồi lùi/});
  await down.waitFor();
  assert.match(await page.locator('.foot-info strong').innerText(),/^0 km/);
  await page.keyboard.press('Shift+x');
  assert.equal(await page.getByLabel('Đổi góc xe hai bánh').innerText(),'Ghi đông');
  await page.waitForTimeout(1500);
  await page.keyboard.down('ArrowDown');
  await page.waitForFunction(()=>document.querySelector('.foot-info strong')?.textContent.includes('Lùi'));
  console.log('Keyboard passed');
  await page.keyboard.up('ArrowDown');
  await page.waitForFunction(()=>document.querySelector('.foot-info strong')?.textContent==='0 km/h');
  await page.setViewportSize({width:844,height:390});
  await page.waitForTimeout(700);
  const box=await down.boundingBox();
  const touch=await page.context().newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
  await page.waitForFunction(()=>document.querySelector('.foot-info strong')?.textContent.includes('Lùi'));
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForFunction(()=>document.querySelector('.foot-info strong')?.textContent==='0 km/h');
  assert.deepEqual(errors,[]);
  console.log('Scooter reverse passed');
}catch(error){
  console.error(error);
  throw error;
}finally{
  await browser?.close();
  await server.close();
}
