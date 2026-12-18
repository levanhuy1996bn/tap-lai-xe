import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5237,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  for(const path of ['/#lai-tu-do/xforce','/kham-pha']){
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    p.setDefaultTimeout(14000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',reverseOptIn:true,batterySaver:true})));
    await p.route('**/src/simulator.jsx*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace('const quality = QUALITY[props.settings.quality];','window.driveProps=props;const quality = QUALITY[props.settings.quality];')});
    });
    await p.goto(new URL(path,server.resolvedUrls.local[0]).href);
    if(path==='/kham-pha')await p.getByRole('button',{name:/Bắt đầu khám phá/}).click();
    await p.locator('.compact-drive').waitFor();
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await p.evaluate(()=>window.driveProps.session.current.gear='R');
    const assist=p.locator('.reverse-assist');
    await assist.click();
    for(const [width,height] of [[390,844],[844,390],[568,320]]){
      await p.setViewportSize({width,height});
      await p.waitForTimeout(350);
      const overlaps=await assist.evaluate(el=>{
        const box=el.getBoundingClientRect();
        return [...document.querySelectorAll('.compact-drive button,.touch-wheel,.foot-pedal,.dat-map')].filter(e=>{
          const r=e.getBoundingClientRect();
          return r.width&&r.left<box.right&&r.right>box.left&&r.top<box.bottom&&r.bottom>box.top;
        }).map(e=>e.className);
      });
      assert.deepEqual(overlaps,[],path+' '+width+' '+overlaps);
    }
    await p.evaluate(()=>window.driveProps.session.current.gear='P');
    await assist.waitFor({state:'hidden'});
    assert.deepEqual(errors,[]);
    console.log(path,'ok');
    await p.close();
  }
}finally{await browser?.close();await server.close()}
