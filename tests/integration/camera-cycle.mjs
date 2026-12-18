import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';

const server=await createServer({server:{host:'127.0.0.1',port:5293,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  for(const path of ['/#lai-tu-do/xforce','/kham-pha']){
    const p=await browser.newPage({viewport:{width:1366,height:880}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(15000);
    await p.goto(new URL(path,server.resolvedUrls.local[0]).href);
    if(path==='/kham-pha')await p.getByText('Ngoại thành · Đèo Mây').click();
    await p.locator('.view-choices').waitFor({state:'attached'});
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    const select=async name=>{
      if(await p.locator('.view-choices').isVisible())
        return p.locator('.view-choices').getByRole('button',{name,exact:true}).click();
      await p.locator('.touch-view').selectOption({label:name});
      await p.locator('.touch-view').blur();
    };
    await select('Ghế lái');
    for(const label of ['Sau xe','Từ trên','Chéo bên','Trước xe','Khoang lái','Ghế lái']){
      await p.keyboard.down('x');
      await p.keyboard.down('x');
      await p.keyboard.up('x');
      await p.waitForFunction(label=>document.querySelector('.view-choices [aria-pressed=true]')?.textContent===label,label);
    }
    await select('Chéo bên');
    await p.keyboard.press('x');
    await p.waitForFunction(()=>document.querySelector('.view-choices [aria-pressed=true]')?.textContent==='Trước xe');
    assert.deepEqual(errors,[]);
    console.log(path,'X cycle passed');
    await p.close();
  }
}finally{await browser?.close();await server.close()}
