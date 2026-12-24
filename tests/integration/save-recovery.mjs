// A damaged guest save must not lock the player out or be silently erased.
import {guestKey,initialProfile} from '../../src/game/career.js';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const base=new URL(process.env.VDO_URL||'http://127.0.0.1:4173');
assert(['localhost','127.0.0.1'].includes(base.hostname));
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
const problems=[];
async function open(raw){
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  page.setDefaultTimeout(60000);
  page.on('pageerror',e=>problems.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
  await page.goto(new URL('/robots.txt',base).href);
  await page.evaluate(([key,value])=>localStorage.setItem(key,value),[guestKey,raw]);
  await page.goto(base.href);
  return page;
}
const saves=page=>page.evaluate(key=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith(key))),guestKey);
try{
  const broken='{"balance":37581,"owned":["vf3"';
  let page=await open(broken);
  const alert=page.getByRole('alert').filter({hasText:'Không đọc được bản lưu'});
  await alert.waitFor();
  await alert.getByRole('button',{name:'Tải lại hồ sơ'}).tap();
  await alert.getByRole('button',{name:'Tạo hồ sơ mới'}).waitFor();
  assert.deepEqual(await saves(page),{[guestKey]:broken});
  await alert.getByRole('button',{name:'Tạo hồ sơ mới'}).tap();
  await page.locator('.dat-viewport canvas').first().waitFor();
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  const {[guestKey]:current,...copies}=await saves(page);
  assert.equal(JSON.parse(current).balance,initialProfile().balance);
  assert.deepEqual(Object.values(copies),[broken]);
  await page.close();

  page=await open(JSON.stringify({balance:37581,owned:['xe-cu','vf3'],vehicle:'xe-cu',active:{id:'a',kind:'viec-cu',status:'accepted'}}));
  await page.locator('.dat-viewport canvas').first().waitFor();
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Điện thoại',exact:true}).tap();
  await page.locator('.mobile-card strong').filter({hasText:/37[., ]581/}).first().waitFor();
  await page.close();
  assert.deepEqual(problems,[]);
  console.log('Damaged save kept, old save upgraded');
}finally{await browser.close()}
