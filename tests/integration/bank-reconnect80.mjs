import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1366,height:860}});
page.setDefaultTimeout(18000);
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
const click=async name=>{
 console.log(String(name));
 const el=(name==="Điện thoại"?page:page.locator(".career-phone")).getByRole('button',{name,exact:typeof name==='string'}).first();
 await el.evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}));
 await el.click({timeout:6000});
};
// Chrome-only transport double. No Supabase credentials or real profiles.
try{
 await page.route('https://**',r=>r.abort());
 await page.route(/\/src\/career\.jsx(\?|$)/,async r=>{
  const response=await r.fetch();
  const body=(await response.text()).replace(/import \{ careerRpc \} from [^;]+;/, `
   import {initialProfile as guest80, guestAction as post80} from '/src/game/career.js';
   const careerRpc=async args=>{
    const p=window.sim80??={...guest80(),bankTime:100000};
    if(!args.p_action)return structuredClone(p);
    if(args.p_action!=='bank')throw Error('unexpected action');
    window.writes80=(window.writes80||0)+1;
    window.sim80=post80(p,'bank',args.p_key,args.p_id);
    throw new TypeError('response lost after commit');
   };
  `).replace(/function CareerBoard\(\{([^}]+)\}\) \{/,'$& user={id:"demo80"};');
  assert.ok(body.includes('writes80')&&body.includes('demo80'));
  await r.fulfill({response,body});
 });
 await page.goto('http://localhost:5173/');
 await click('Điện thoại');await click('Ngân hàng');await click('Nộp từ ví');await click('Xác nhận');
 await page.waitForFunction(()=>window.writes80===1);
 assert.ok(await page.evaluate(()=>localStorage.getItem('vdo:bank:request:demo80')));
 await page.context().setOffline(true);await page.waitForTimeout(400);await page.context().setOffline(false);
 await page.getByText(/Đã ghi nhận giao dịch/).waitFor();
 assert.deepEqual(await page.evaluate(()=>[window.writes80,window.sim80.balance,window.sim80.driver_life.bank.accounts[0],localStorage.getItem('vdo:bank:request:demo80')]),[1,19000,1000,null]);
 assert.deepEqual(errors,[]);console.log('Chrome reconnect passed');
}finally{await browser.close()}
