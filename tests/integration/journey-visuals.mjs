import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5261,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(45000);
  const key='vdo:career:guest:1';
  await p.addInitScript(key=>localStorage.setItem(key,JSON.stringify({
    balance:74040,owned:['xforce'],xp:900,station:0,vehicle:'xforce',paints:{},
    active:null,revision:2,history:[],homes:['tile'],home:'tile'
  })),key);
  p.on('console',msg=>{if(/shader error|VALIDATE_STATUS|INVALID_OPERATION|framebuffer incomplete/i.test(msg.text()))errors.push(msg.text().slice(0,350))});
  await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',batterySaver:false})));
  for(const path of ['/gara','/nghe-nghiep']){
    await p.goto(new URL(path,server.resolvedUrls.local[0]).href);
    const nav=p.locator('.career>.hub-links');
    await nav.waitFor();
    for(const width of [320,390,844,1260]){
      await p.setViewportSize({width,height:width===844?390:800});
      const boxes=await nav.evaluate(n=>Array.from(n.children,b=>{
        const {width,height,x,right}=b.getBoundingClientRect();
        return {width,height,overflow:b.scrollWidth>b.clientWidth||b.scrollHeight>b.clientHeight||x<0||right>innerWidth};
      }));
      assert.ok(boxes.every(b=>!b.overflow&&Math.abs(b.width-boxes[0].width)<1&&b.height===boxes[0].height),JSON.stringify(boxes));
      if(process.env.SNAPSHOTS&&path==='/nghe-nghiep')await testShot(nav,{path:'/tmp/links-'+width+'.png'});
    }
  }
  await p.getByRole('button',{name:'Hành trình của tôi',exact:true}).click();
  await p.locator('.compact-drive').waitFor();
  await p.locator('.drive-loading').waitFor({state:'hidden'});
  await p.waitForTimeout(1700);
  if(process.env.SNAPSHOTS)await testShot(p,{path:'/tmp/drive-aa.png'});
  for(const [width,height] of [[390,844],[844,390],[320,640]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(650);
    const prompt=p.locator('.world-service[data-home=true]');
    await prompt.waitFor();
    const box=await prompt.boundingBox();
    assert.ok(box.x>=0&&box.x+box.width<=width&&box.y>0&&box.y+box.height<=height);
    if(process.env.SNAPSHOTS)await testShot(p,{path:'/tmp/parking-'+width+'.png'});
  }
  await p.locator('.dat-weather-select').evaluate(el=>{
    el.value='rain';
    el.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await p.waitForTimeout(1200);
  assert.deepEqual(errors,[]);
  console.log('journey visuals ok');
}finally{await browser?.close();await server.close()}
