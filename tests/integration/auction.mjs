import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5268,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('dialog',d=>d.accept());
  p.setDefaultTimeout(20000);
  await p.addInitScript(()=>{
    const profile={balance:50000000,owned:['xforce'],vehicle:'xforce',xp:2000,active:null,history:[],paints:{},garage:{},revision:2,homes:['room'],home:'room'};
    const lot={round:44,ends:600000,now:10000,model:'vf3',price:35000000,xp:50,damage:40,energy:35,repair:2450000,step:350000,opening:23100000,next:23100000,bids:0,history:[]};
    window.mockAuction=({p_action:a,p_key:key})=>{
      if(a==='auction_read')return {...lot,revision:profile.revision};
      if(a==='auction_bid'&&key==='44:23100000'){
        profile.balance-=lot.next;
        profile.revision++;
        lot.pending={round:44,model:'vf3',amount:lot.next};
        lot.round++;
      }else if(a==='auction_claim'&&key==='44'){
        profile.owned.push('vf3');
        profile.garage.vf3={damage:40,energy:35,auction:{round:44,paid:lot.next,repair:lot.repair,owners:1}};
        profile.revision++;
        lot.pending=null;
      }else if(a==='auction_fix'&&key==='vf3'){
        profile.balance-=lot.repair;
        profile.garage.vf3.auction.restored=true;
        profile.garage.vf3.damage=0;
        profile.revision++;
      }
      return structuredClone(profile);
    };
  });
  await p.route('**/src/account.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace('async function careerRpc(params) {','async function careerRpc(params) { return window.mockAuction(params);')});
  });
  await p.route('**/src/career.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/function Career\(\{([^}]*)\}\) \{/,'function Career({$1}) {user={id:"test"};')});
  });
  await p.goto(new URL('/gara',server.resolvedUrls.local[0]).href);
  await p.locator('.auction>summary').click();
  await p.getByRole('button',{name:/Đặt giá ·/}).click();
  await p.getByText('Nhận xe vào gara',{exact:true}).click();
  await p.getByRole('button',{name:/Phục chế ·/}).click();
  await p.getByText(/Đã phục chế · Có thể bán/).waitFor();
  await p.getByRole('button',{name:/Bán · 26.600.000/}).waitFor();
  for(const [width,height] of [[320,640],[844,390],[1280,720]]){
    await p.setViewportSize({width,height});
    assert.ok(await p.locator('.auction').evaluate(el=>el.scrollWidth<=el.clientWidth));
  }
  assert.deepEqual(errors,[]);
  console.log('Auction UI passed');
}finally{await browser?.close();await server.close()}
