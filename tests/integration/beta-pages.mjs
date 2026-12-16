// Run with Playwright and a local Vite preview, e.g. VDO_URL=http://127.0.0.1:4173.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const base=new URL(process.env.VDO_URL||'http://127.0.0.1:4173');
assert(['localhost','127.0.0.1'].includes(base.hostname));
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
const problems=[];
const {build}=await (await fetch(new URL('/version.json',base))).json();
const pages=['sanh','huong-dan','truong-lai','ly-thuyet','lai-tu-do','kham-pha','kham-pha/ky-nang',
  'nghe-nghiep','gara','xem-xe','doan-xe','cong-dong'];
try{
  for(const width of [360,1366]){
    const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<500,isMobile:width<500});
    await page.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
    page.on('pageerror',e=>problems.push([page.url(),e.message]));
    for(const name of pages){
      await page.goto(base.href+'#'+name);
      await page.waitForFunction(()=>!document.querySelector('.loading-state')&&document.querySelector('#root')?.innerText.length>25,null,{timeout:15000});
      await page.waitForTimeout(450);
      if(name==='huong-dan'){
        const guide=page.locator('.guide-activities');
        assert.ok(build.startsWith((await guide.locator('small').innerText()).slice(1)+'.'));
        await guide.getByRole('button',{name:'Chơi thể thao'}).click();
        assert.equal(await guide.locator('a').getAttribute('href'),'#kham-pha');
        assert.match(await guide.locator('p').innerText(),/5 lượt/);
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
    await page.close();
  }
  assert.deepEqual(problems,[]);
}finally{await browser.close()}
