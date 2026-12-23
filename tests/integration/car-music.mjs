import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const streams=[{name:'Đài thử',url:'https://radio.example.test/live'}];
const server=await createServer({define:{'import.meta.env.VITE_RADIO_STATIONS':JSON.stringify(JSON.stringify(streams))},server:{host:'127.0.0.1',port:5275,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});

  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  await p.addInitScript(vehicle=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:[vehicle],xp:900,station:0,vehicle,paints:{},active:null,driver_life:{regulars:{2:{rides:4,trust:5,stars:5,progress:2,reply:"quiet"}}},revision:2,history:[],homes:['room'],home:'room'})),'xforce');
  await p.addInitScript(()=>{
    const Native=window.Audio;
    window.Audio=class extends Native{constructor(){super();window.lastAudio=this}};
  });
  await p.route('**/src/game/car-music.js*',async route=>{
    const response=await route.fetch();
    await route.fulfill({response,body:(await response.text())
      .replace('const foot=car.onFoot;', 'const foot=window.testFoot??car.onFoot;duck=duck||window.testDuck;')
      .replace('volume.gain.value=0;', 'window.musicLevel=volume.gain;window.musicFilter=filter.frequency;volume.gain.value=0;')});
  });
  await p.goto(new URL('/nghe-nghiep',server.resolvedUrls.local[0]).href);
  await p.getByText('Hành trình của tôi',{exact:true}).click();
  await p.locator('.dat-map').waitFor();
  const button=(name,root=p)=>root.getByRole('button',{name,exact:true});
  const panel=p.locator('.car-music[open]');
  await button('Điện thoại').click();
  await button('Nhạc trên xe',p.locator('.career-phone')).click();
  async function checkLayout(){
    await p.waitForTimeout(350);
    assert.ok(await panel.evaluate(d=>{
      const rect=q=>d.querySelector(q).getBoundingClientRect();
      const sensor=document.querySelector('.dat-sim .sensor');
      return rect('.deck').bottom<=rect('.transport').top&&(!sensor||innerWidth>480||
        sensor.getBoundingClientRect().right<=document.querySelector('.dat-view-tools .sim-actions').getBoundingClientRect().left);
    }));
    if(process.env.MUSIC_SHOTS)await testShot(p,{path:"/tmp/music55-"+p.viewportSize().width+".png"});
  }
  await panel.waitFor();
  await checkLayout();
  const {readFileSync}=await import('node:fs');
  const file=readFileSync('public/audio/radio/city.mp3');
  const frame=(id,text)=>{
    const data=Buffer.isBuffer(text)?text:Buffer.from('\x03'+text),size=Buffer.alloc(6);
    size.writeUInt32BE(data.length);
    return Buffer.concat([Buffer.from(id),size,data]);
  };
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
  const picture=Buffer.concat([Buffer.from('\0image/png\0\x03\0'),png]);
  const tag=Buffer.concat([frame('TIT2','Thành phố'),frame('TPE1','Tài Xế'),frame('APIC',picture)]);
  const tagged=Buffer.concat([Buffer.from([73,68,51,3,0,0,0,0,tag.length>>7,tag.length&127]),tag,file]);
  await panel.locator('input[type=file]').setInputFiles([tagged,file].map((buffer,i)=>({name:'track'+i+'.mp3',mimeType:'audio/mpeg',buffer})));
  await p.waitForFunction(()=>window.lastAudio?.currentTime>.1);
  await panel.getByText('Thành phố',{exact:true}).waitFor();
  await panel.getByText('Tài Xế',{exact:true}).waitFor();
  await panel.locator('img').evaluate(img=>img.decode());
  await p.waitForFunction(()=>window.musicLevel?.value>.27);
  await p.evaluate(()=>window.testFoot={x:1000000,z:1000000});
  await p.waitForFunction(()=>musicLevel.value<.001&&musicFilter.value<1300);
  await p.evaluate(()=>{window.testFoot=null;window.testDuck=true});
  await p.waitForFunction(()=>musicLevel.value>.06&&musicLevel.value<.07);
  await p.evaluate(()=>window.testDuck=false);
  await p.waitForFunction(()=>musicLevel.value>.27);
  await button('Tạm dừng',panel).click();
  assert.ok(await p.evaluate(()=>lastAudio.paused));
  await button('Phát',panel).click();
  await button('Thu gọn trình phát').click();
  await p.keyboard.press('BracketRight');
  await p.keyboard.press('p');
  await panel.getByText('track1',{exact:true}).waitFor();
  await button('Lặp một MP3').click();
  await p.evaluate(()=>lastAudio.dispatchEvent(new Event('ended')));
  await p.waitForFunction(()=>lastAudio.currentTime>.1);
  assert.equal(await panel.locator('.deck b').innerText(),'track1');
  for(const [width,height] of [[320,640],[844,390],[1280,720]]){
    await p.setViewportSize({width,height});
    await panel.waitFor();
    await checkLayout();
    assert.ok(await panel.evaluate(d=>d.scrollWidth<=d.clientWidth&&d.getBoundingClientRect().right<=innerWidth));
  }
  await button('Radio',panel).click();
  await p.route(streams[0].url,r=>r.fulfill({contentType:'audio/mpeg',headers:{'access-control-allow-origin':'*'},body:file}));
  await button('Đài thử').click();
  await p.waitForFunction(()=>lastAudio.currentSrc.startsWith('https://radio.example.test')&&lastAudio.currentTime>.1);
  await p.evaluate(()=>lastAudio.dispatchEvent(new Event('error')));
  await panel.getByRole('alert').waitFor();
  assert.ok(await p.evaluate(()=>lastAudio.paused));
  await button('Yêu thích Đường ven biển').click();
  await panel.locator('input[type=checkbox]').check();
  await p.route('**/city.mp3',r=>r.abort());
  await button('Phố đêm').click();
  await p.waitForFunction(()=>lastAudio.currentSrc.endsWith('coast.mp3')&&!lastAudio.paused&&lastAudio.readyState>=2);
  assert.ok(JSON.parse(await p.evaluate(()=>localStorage.getItem('vdo:music:1'))).stars.includes('coast'));
  await button('Có sẵn').click();
  await button('Tài Xế · Jazz').click();
  assert.ok(await p.evaluate(()=>lastAudio.paused));
  await button('Tạm dừng',panel).click();
  await button('Phát',panel).click();
  await panel.locator('.deck').getByText('Tài Xế · Jazz').waitFor();
  await button('MP3').click();
  await button('1 · track0').click();
  await p.waitForFunction(()=>lastAudio.currentTime>.1&&!lastAudio.paused);
  await button('Thu gọn trình phát').click();
  assert.deepEqual(errors,[]);
  console.log('MP3, radio, phone, hotkeys, layout OK');
}finally{await browser?.close();await server.close()}
