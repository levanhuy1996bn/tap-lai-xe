import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{host:'127.0.0.1',port:5394,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  for(const id of ['corsa-6s','falco-r','strale-82','bmw-330i','mercedes-glc']){
    const p=await browser.newPage({viewport:{width:1366,height:880}});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
    p.on('console',m=>{if(/Shader Error|WebGL: INVALID|feedback loop/i.test(m.text()))errors.push(m.text().slice(0,200))});
    p.setDefaultTimeout(15000);
    await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',mirrors:true,autoGraphics:false,adaptive:false})));
    await p.addInitScript(()=>{
      const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText;
      window.gauges=[];
      proto.fillText=function(...args){
        if(this.canvas.width===800&&this.canvas.height===300)window.gauges.push(String(args[0]));
        return draw.apply(this,args);
      };
    });
    await p.goto(server.resolvedUrls.local[0]+'kham-pha/'+id);
    await p.getByText('Ngoại thành · Đèo Mây').click();
    const canvas=p.locator('.dat-sim canvas').first();
    await canvas.waitFor();
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    for(const label of ['Khoang lái','Ghế lái','Sau xe']){
      if(await p.locator('.view-choices').isVisible())await p.locator('.view-choices').getByRole('button',{name:label,exact:true}).click();
      else await p.locator('.touch-view').selectOption({label});
      await p.waitForTimeout(650);
      await p.evaluate(()=>document.activeElement.blur());
      if(label==='Khoang lái'&&!['bmw-330i','mercedes-glc'].includes(id)){
        await p.keyboard.press('b');
        await p.keyboard.down('s');
        await p.waitForTimeout(250);
        await p.keyboard.press('i');
        await p.waitForFunction(()=>window.gauges.includes('800'));
        await p.keyboard.press('d');
        await p.keyboard.press('f');
        await p.keyboard.up('s');
        await p.keyboard.down('w');
        await p.waitForFunction(()=>window.gauges.some(v=>/^D/.test(v))&&window.gauges.some(v=>Number(v)>1&&Number(v)<100));
        await p.waitForTimeout(500);
        await p.keyboard.up('w');
      }
      assert.deepEqual(errors,[]);
      if(label!=='Sau xe')await testShot(p,{path:'/tmp/'+id+(label==='Ghế lái'?'-driver':'-cabin')+'.png',clip:await canvas.boundingBox()});
    }
    console.log(id,'passed');
    await p.close();
  }
}finally{await browser?.close();await server.close()}
