// Run with Playwright and a local Vite preview, e.g. VDO_URL=http://127.0.0.1:4173.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const base=new URL(process.env.VDO_URL||'http://127.0.0.1:4173');
assert(['localhost','127.0.0.1'].includes(base.hostname));
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
const problems=[];
const {build}=await (await fetch(new URL('/version.json',base))).json();
const pages=['sanh','huong-dan','truong-lai','ly-thuyet','lai-tu-do','kham-pha',
  'nghe-nghiep','gara','xem-xe','doan-xe','cong-dong'];
try{
  const xml=await (await fetch(new URL('/sitemap.xml',base))).text();
  const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(urls.length,12);
  const images=new Set();
  for(const url of urls){
    const response=await fetch(new URL(new URL(url).pathname,base));
    assert.equal(response.status,200,url);
    const html=await response.text();
    assert.ok(html.includes('rel="canonical" href="'+url+'"'),url);
    assert.ok(html.includes('<h1>'),url);
    for(const key of ['title','description','image','url','image:alt'])
      assert.equal(html.split('property="og:'+key+'"').length,2,url);
    const image=new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
    assert.equal(image.origin,new URL(url).origin);
    assert.ok(!images.has(image.href));
    images.add(image.href);
    const card=await fetch(new URL(image.pathname,base));
    assert.equal(card.headers.get('content-type'),'image/jpeg');
    assert.ok((await card.arrayBuffer()).byteLength>10000);
    if(!url.includes('/so-tay/')){
      assert.ok(html.includes('property="og:url" content="'+url+'"'),url);
      assert.ok(html.includes('google-site-verification'),url);
    }
  }
  for(const width of [360,1366]){
    const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<500,isMobile:width<500});
    await page.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
    page.on('pageerror',e=>problems.push([page.url(),e.message]));
    for(const name of pages){
      await page.goto(base.href+(width===360?'#'+name:name==='sanh'?'':name));
      await page.waitForFunction(()=>!document.querySelector('.loading-state')&&document.querySelector('#root')?.innerText.length>25,null,{timeout:15000});
      await page.waitForTimeout(450);
      assert.equal(new URL(page.url()).pathname,name==='sanh'?'/':'/'+name);
      if(['sanh','huong-dan'].includes(name)){
        const menu=page.locator('.mobile-menu');
        assert.equal(await menu.isVisible(),width===360);
        if(width===360){
          await menu.tap();
          const drawer=page.locator('#game-menu[open]');
          await drawer.waitFor({timeout:4000});
          assert.equal(await drawer.getByRole('link',{name:'Gara'}).count(),1);
          assert.equal(await drawer.getByText('Trường lái').count(),0);
          await page.keyboard.press('Escape');
          await drawer.waitFor({state:'hidden'});
          await page.setViewportSize({width:800,height:360});
          await menu.tap();
          await drawer.getByRole('button',{name:'Đóng menu'}).tap();
          await page.setViewportSize({width,height:800});
        }
      }
      if(name==='huong-dan'){
        const guide=page.locator('.guide-activities');
        assert.ok(build.startsWith((await guide.locator('small').innerText()).slice(1)+'.'));
        const search=guide.getByRole('searchbox');
        await search.fill('cuu thuong');
        assert.equal(await guide.getByRole('button').count(),1);
        assert.match(await guide.locator('p[aria-live]').innerText(),/200 XP/);
        await search.fill('zzzzzz');
        await guide.getByRole('status').waitFor();
        await search.fill('');
        await guide.getByRole('button',{name:'Chơi thể thao'}).click();
        assert.equal(await guide.getByRole('link',{name:'Mở Khám phá'}).getAttribute('href'),'/kham-pha');
        assert.match(await guide.locator('p[aria-live]').innerText(),/5 lượt/);
      }
      if(name==='sanh'){
        await page.locator('.beta-open:visible').first().click({timeout:6000});
        const form=page.locator('.beta-form[open]');
        assert.equal(await form.locator('header strong').innerText(),'Góp ý · '+build);
        await form.getByRole('button',{name:'Báo lỗi'}).click();
        await form.getByRole('button',{name:'Đóng phản hồi'}).click();
      }
      assert.equal(await page.getByText('Không mở được màn hình này',{exact:true}).count(),0,name);
      const result=await page.evaluate(()=>[document.title,document.documentElement.scrollWidth,innerWidth,document.querySelector('#root').innerText.slice(-65)]);
      console.log(width,name,...result.slice(0,3));
      if(result[1]>result[2]+1||/Đang tải…|Đang mở hồ sơ…/.test(result[3]))problems.push([name,result]);
    }
    await page.goto(new URL('/truong-lai',base).href);
    await page.locator('.school a[href="/ly-thuyet"]').click();
    await page.waitForURL('**/ly-thuyet');
    await page.goBack();
    await page.locator('.school').waitFor();
    await page.goForward();
    await page.waitForURL('**/ly-thuyet');
    await page.reload();
    await page.locator('.site-header').waitFor();
    assert.ok((await page.locator('link[rel=canonical]').getAttribute('href')).endsWith('/ly-thuyet'));
    await page.close();
  }
  assert.deepEqual(problems,[]);
  const ctx=await browser.newContext();
  const app=await ctx.newPage();
  app.setDefaultTimeout(15000);
  await app.goto(base.href);
  await app.locator('.lobby-tools [aria-label="Cài đặt sảnh"]').click();
  await app.getByText('Tải bản chơi ngoại tuyến',{exact:true}).click();
  await app.getByText(/Đã tải\. Bạn có thể mở Khám phá/).waitFor();
  await app.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const files=await app.evaluate(async()=>{
    const key=(await caches.keys()).find(k=>k.startsWith('vdo-offline-'));
    return (await (await caches.open(key)).keys()).map(req=>new URL(req.url).pathname);
  });
  assert.ok(files.includes('/')&&files.some(path=>path.endsWith('.css')));
  assert.ok(files.every(path=>path==='/'||path.startsWith('/assets/')||/\.(webmanifest|ico|png|svg)$/.test(path)));
  await app.evaluate(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({
    quality:'low',autoGraphics:false,showFps:true,batterySaver:true,saverFps:24
  })));
  await app.setViewportSize({width:390,height:844});
  // Use the production bundle and a fixed seed. Measure from the actual click,
  // including world generation before the simulator mounts.
  async function measure(label,button){
    await button.evaluate(el=>el.addEventListener('click',()=>performance.mark('drive-start'),{once:true}));
    await button.click();
    await app.locator('.frame-stats[data-scene-ms]').waitFor({state:'attached'});
    await app.locator('.drive-loading').waitFor({state:'hidden'});
    const elapsed=await app.evaluate(()=>Math.round(performance.measure('drive-ready','drive-start').duration));
    await app.locator('.frame-stats[data-pixels]').waitFor({state:'attached'});
    const data=await app.locator('.frame-stats').evaluate(el=>({...el.dataset}));
    const sceneMs=Number(data.sceneMs);
    assert.ok(sceneMs>=0&&elapsed>=sceneMs&&elapsed<15000,JSON.stringify({label,elapsed,sceneMs}));
    assert.ok(Number(data.pixels)>0&&Number(data.textures)>0&&Number(data.geometries)>0);
    console.log('Scene check',JSON.stringify({build,label,elapsed,sceneMs,...Object.fromEntries(
      ['pixels','textures','geometries'].map(k=>[k,Number(data[k])]))}));
  }
  await ctx.setOffline(true);
  await app.goto(new URL('/kham-pha',base).href);
  await app.getByPlaceholder('Để trống để tạo ngẫu nhiên').fill('release-30');
  await measure('fresh',app.getByText('Bắt đầu khám phá',{exact:true}));
  // Simulate the visibility event synchronously so the periodic timer cannot
  // satisfy the assertion. This context only contains our disposable save.
  const checkpoint=await app.evaluate(()=>{
    localStorage.removeItem('vdo:explore');
    Object.defineProperty(document,'hidden',{configurable:true,value:true});
    try{
      document.dispatchEvent(new Event('visibilitychange'));
      return JSON.parse(localStorage.getItem('vdo:explore'));
    }finally{
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    }
  });
  assert.equal(checkpoint?.seed,'release-30');
  await app.reload();
  const read=()=>app.evaluate(()=>JSON.parse(localStorage.getItem('vdo:explore')));
  const saved=await read();
  assert.equal(saved.seed,'release-30');
  // Distinct state prevents a silent fresh spawn from passing as a restore.
  Object.assign(saved,{energy:61,damage:7,yaw:.35,weather:'rain'});
  await app.evaluate(value=>localStorage.setItem('vdo:explore',JSON.stringify(value)),saved);
  await app.reload();
  await measure('resume',app.getByRole('button',{name:'Lái tiếp',exact:true}));
  const restored=await read();
  for(const field of ['seed','vehicle','regions','energy','damage','weather','x','z','yaw'])
    assert.deepEqual(restored[field],saved[field],field);
  console.log('Offline checkpoint restored');
  await app.goto(new URL('/xem-xe',base).href);
  await app.getByText('Đi bộ trong showroom',{exact:true}).waitFor();
  assert.equal(await app.evaluate(()=>fetch('/version.json',{cache:'no-store'}).then(()=>true,()=>false)),false);
  await ctx.close();
  console.log('Offline exploration and showroom passed');
}finally{await browser.close()}
