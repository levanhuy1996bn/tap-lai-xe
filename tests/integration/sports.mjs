import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer,preview} from 'vite';
const server=process.argv.includes('--dev')?await createServer({server:{host:'127.0.0.1',port:5282}}):await preview({preview:{host:'127.0.0.1',port:5281}});
if(!server.resolvedUrls)await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1440,height:1024}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,350))});
  await p.addInitScript(()=>{
    window.nodes=[];
    const Base=window.AudioWorkletNode;
    window.AudioWorkletNode=class extends Base{
      constructor(...args){
        super(...args);
        const meter=this.context.createAnalyser();
        this.connect(meter);
        this.addEventListener('processorerror',()=>console.error('processor error'));
        window.nodes.push(meter);
      }
    };
  });
  await p.goto(server.resolvedUrls.local[0]+'xem-xe');
  for(const id of ['corsa-6s','falco-r','strale-82','bmw-330i','mercedes-glc']){
    if(id==='corsa-6s')await p.getByRole('button',{name:/Xe thể thao/}).click();
    if(id==='bmw-330i')await p.getByRole('button',{name:'Xe phổ thông'}).click();
    await p.locator('[data-model="'+id+'"]').click();
    await p.getByRole('button',{name:'Nghe tiếng máy'}).click();
    await p.waitForTimeout(1350);
    const stats=await p.evaluate(()=>{
      const a=window.nodes.at(-1);
      if(!a)return null;
      const buf=new Float32Array(2048);
      a.getFloatTimeDomainData(buf);
      return [window.nodes.length,Math.max(...buf),Math.sqrt(buf.reduce((n,x)=>n+x*x,0)/buf.length)];
    });
    console.log(id,stats);
    await testShot(p.locator('.fleet-stage canvas'),{path:'/tmp/'+id+'.png'});
    assert.ok(stats&&stats[2]>.001&&stats[1]<1,id);
    await p.getByRole('button',{name:'Dừng nghe'}).click();
  }
  await p.locator('[data-model="xforce"]').click();
  assert.equal(await p.getByRole('button',{name:'Nghe tiếng máy'}).count(),0);
  await p.getByRole('button',{name:/Xe thể thao/}).click();
  await p.locator('[data-model="falco-r"]').click();
  await p.locator('a[href="/kham-pha/falco-r"]').first().click();
  assert.equal(await p.locator('.trip-model select').inputValue(),'falco-r');
  await p.getByPlaceholder('Để trống để tạo ngẫu nhiên').fill('release-30');
  await p.getByText('Bắt đầu khám phá',{exact:true}).click();
  await p.locator('.dat-sim canvas').first().waitFor();
  await p.locator('.drive-loading').waitFor({state:'hidden'});
  await p.waitForTimeout(1800);
  await testShot(p,{path:'/tmp/drive51.png',clip:await p.locator('.dat-sim canvas').first().boundingBox()});
  await p.keyboard.press('b');
  await p.keyboard.down('s');
  await p.waitForTimeout(250);
  await p.keyboard.press('i');
  await p.waitForFunction(()=>window.nodes.length===6,null,{timeout:7000});
  await p.keyboard.press('d');
  await p.keyboard.press('f');
  await p.keyboard.up('s');
  await p.keyboard.down('w');
  await p.waitForTimeout(1600);
  await p.keyboard.up('w');
  const level=await p.evaluate(()=>{
    const buf=new Float32Array(2048);
    window.nodes.at(-1).getFloatTimeDomainData(buf);
    return Math.max(...buf);
  });
  console.log('Falco R on road',level);
  assert.ok(level>.001&&level<1);
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
