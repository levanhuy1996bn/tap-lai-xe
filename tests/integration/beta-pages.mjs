// Run with Playwright and a local Vite preview, e.g. VDO_URL=http://127.0.0.1:4173.
import {initialProfile,guestKey} from '../../src/game/career.js';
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
  assert.deepEqual(urls.map(url=>new URL(url).pathname).sort(), ['/', ...['doan-xe','gara','kham-pha','nghe-nghiep'].map(name=>'/so-tay/'+name+'.html')]);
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
    page.setDefaultTimeout(15000);
    await page.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
    page.on('pageerror',e=>problems.push([page.url(),e.message]));
    await page.goto(new URL('/truong-lai',base).href);
    await page.locator('.dat-viewport canvas').first().waitFor();
    await page.locator('.drive-loading').waitFor({state:'hidden'});
    const canvas=await page.locator('.dat-viewport canvas').first().elementHandle();
    for(const name of pages){
      await page.goto(base.href+'#'+name);
      await page.waitForURL(u=>u.pathname==='/'&&!u.hash);
      assert.ok(await canvas.evaluate(el=>el.isConnected),name);
    }
    assert.equal(await page.title(),'Hành trình của tôi · Việt Nam Life');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.getByRole('button',{name:'Cài đặt mô phỏng'}).click();
    await page.locator('.beta-open:visible').first().click();
    const form=page.locator('.beta-form[open]');
    assert.equal(await form.locator('header strong').innerText(),'Góp ý · '+build);
    await form.getByRole('button',{name:'Báo lỗi'}).click();
    await form.getByRole('button',{name:'Đóng phản hồi'}).click();
    await page.close();
  }
  assert.deepEqual(problems,[]);
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const app=await ctx.newPage();
  app.setDefaultTimeout(20000);
  app.on('pageerror',e=>problems.push(e.message));
  await app.goto(base.href);
  await app.locator('.dat-viewport canvas').first().waitFor();
  await app.getByRole('button',{name:'Cài đặt mô phỏng'}).click();
  await app.getByRole('button',{name:'Thiết bị',exact:true}).click();
  await app.getByText('Tải bản chơi ngoại tuyến',{exact:true}).click();
  await app.getByText(/Đã tải.*hành trình khách/).waitFor();
  await app.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const files=await app.evaluate(async()=>{
    const key=(await caches.keys()).find(k=>k.startsWith('vdo-offline-'));
    return (await (await caches.open(key)).keys()).map(req=>new URL(req.url).pathname);
  });
  assert.ok(files.includes('/')&&files.some(path=>path.endsWith('.css')));
  const {readdirSync}=await import('node:fs');
  for(const file of readdirSync('dist/assets').filter(f=>/\.(glb|hdr)$/.test(f))){
    assert.ok(files.includes('/assets/'+file),'Missing offline asset '+file);
  }
  assert.ok(files.every(path=>path==='/'||path.startsWith('/assets/')||/\.(webmanifest|ico|png|svg)$/.test(path)));
  await app.evaluate(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({
    quality:'low',autoGraphics:false,showFps:true,batterySaver:true,saverFps:24
  })));
  const saved={...initialProfile(),balance:37581};
  await app.evaluate(([key,value])=>localStorage.setItem(key,JSON.stringify(value)),[guestKey,saved]);
  await ctx.setOffline(true);
  await app.reload();
  await app.locator('.frame-stats[data-pixels]').waitFor({state:'attached'});
  await app.locator('.drive-loading').waitFor({state:'hidden'});
  const stats=await app.locator('.frame-stats').evaluate(el=>({...el.dataset}));
  assert.ok(+stats.sceneMs>=0&&+stats.sceneMs<15000&&+stats.pixels>0&&+stats.textures>0&&+stats.geometries>0);
  assert.equal(await app.evaluate(key=>JSON.parse(localStorage.getItem(key)).balance,guestKey),saved.balance);
  await app.getByRole('button',{name:'Điện thoại',exact:true}).tap();
  await app.locator('.mobile-card strong').filter({hasText:/37[., ]581/}).first().waitFor();
  assert.deepEqual(problems,[]);
  console.log('Offline guest restored',build,stats);
}finally{await browser.close()}
