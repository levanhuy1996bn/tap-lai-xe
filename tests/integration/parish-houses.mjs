import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5649,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1100,height:800}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(()=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',adaptive:false,autoGraphics:false,engineSound:true}));
  });
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([\s\S]*?\n  \}\);/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  // Fixed camera for comparing the same facade at ten sites without the HUD.
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('camera.zoom=photo',`
      if(window.parishCamera){
        const {x,y,z,eye,aim}=window.parishCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x,y+aim,z);
        camera.fov=64;
      }
      camera.zoom=photo`)});
  });
  page.setDefaultTimeout(60000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  const ids=await page.evaluate(()=>inspectRoad.route.churches.map(site=>site.id));
  assert.equal(ids.length,11);
  if(!process.env.COURTYARD&&!process.env.PARISH_ACTIVITIES)await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
  const shot=async name=>{
    await page.waitForTimeout(950);
    const canvas=await page.locator('.dat-viewport canvas[data-engine]').first().boundingBox();
    await testShot(page,{clip:canvas,
      path:(process.env.ROOMS?'test-results/phase-61.5/':'test-results/phase-60.4/')+name+'.jpg',quality:90});
    console.log(name);
  };
  if(!process.env.COURTYARD&&!process.env.PARISH_ACTIVITIES&&!process.env.INTERIOR&&!process.env.ROOMS)for(const [i,id] of ids.entries()){
    if(process.env.PARISHES&&!process.env.PARISHES.split(',').includes(id))continue;
    await page.evaluate(({id,i})=>{
      const {car,route}=inspectRoad;
      const site=route.churches.find(p=>p.id===id);
      const {x,z}=site.houses[i%2];
      window.parishCamera={x,y:site.y,z,eye:[-8,8,28],aim:5.1};
      Object.assign(car,{x:x+9,z:z+18,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,2)-car.datClock*90000});
    },{id,i});
    await shot(id);
  }

  await page.evaluate(()=>{
    const {car,route}=inspectRoad;
    const h=route.churches[0].houses[0];
    window.house=h;
    window.parishCamera=null;
    Object.assign(car,{x:h.x+8,z:h.z+15,yaw:0,gear:'P',speed:0});
  });
  // Let the streamed district and input handlers settle after moving the test car.
  await page.waitForFunction(()=>Math.abs(inspectRoad.car.x-house.x-8)<1&&Math.abs(inspectRoad.car.speed)<.05);
  await page.waitForTimeout(1800);
  await page.keyboard.down('Enter');
  await page.waitForTimeout(150);
  await page.keyboard.up('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot);
  if(process.env.COURTYARD){
    const panel=page.getByRole('region',{name:'Sân giáo xứ'});
    const click=name=>panel.getByRole('button',{name,exact:true}).click({timeout:10000});
    const approach=()=>page.evaluate(()=>{
      const {car}=inspectRoad,{site,event}=car.courtyard;
      Object.assign(car.onFoot,{x:site.x+event.host.x*.76,z:site.z+event.host.z+1,yaw:0,facing:0});
    });
    for(const [hour,action,count] of [[7,'Gói quà',2],[8,'Tưới hoa',2],[14,'Gom lá',3]]){
      await page.evaluate(hour=>{
        const {car,route}=inspectRoad,site=route.churches[0];
        car.datStartedAt=Date.UTC(2026,11,24,hour-7,site.life.delay+5)-car.datClock*90000;
        Object.assign(car.onFoot,{x:site.x,z:site.z+13});
      },hour);
      await page.waitForFunction(action=>inspectRoad.car.courtyard?.event?.action===action,action);
      await approach();
      await click('Chào hỏi');
      await click('Hỏi lịch lễ');
      await panel.getByText(/19:00/).waitFor({timeout:5000});
      await click(hour===8?'Hỏi lớp giáo lý':'Hỏi chỗ đỗ xe');
      await click('Nhận việc');
      assert.ok(await page.evaluate(()=>!inspectRoad.car.parish.life.speech));
      await page.waitForTimeout(230);
      await testShot(page,{path:'test-results/phase-62.8/start-'+hour+'.png'});
      for(let i=0;i<count;i++){
        await page.evaluate(()=>{
          const {car}=inspectRoad,{site,target:[x,z]}=car.courtyard;
          Object.assign(car.onFoot,{x:site.x+x*.84,z:site.z+z+1.1});
        });
        await click(action);
      }
      await approach();
      await click('Báo hoàn thành');
      await panel.getByText(/Đã tham gia hôm nay/).waitFor({timeout:5000});
      await testShot(page,{path:'test-results/phase-62.8/event-'+hour+'.png'});
    }
    const titles=await page.evaluate(async()=>{
      const {journal}=await import('/src/game/parish-journal.js');
      return journal(inspectRoad.car.parish.id).filter(r=>r.kind==='event').map(r=>r.title);
    });
    assert.deepEqual(titles,['Cùng dọn sân','Chăm hoa nhà thờ','Quà Giáng sinh']);
    console.log('Courtyard events and dialogue passed',titles);
  }else{
  await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:house.x,z:house.z+8.5,yaw:0,facing:0}));
  await page.keyboard.down('w');
  await page.waitForFunction(()=>inspectRoad.car.onFoot.z<house.z+.5);
  await page.keyboard.up('w');
  await shot('stairs');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>inspectRoad.car.onFoot.z<house.z-4.6);
  await page.keyboard.up('w');
  assert.ok(await page.evaluate(()=>inspectRoad.car.onFoot.upperHouse===house.key));
  await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:house.x-6,z:house.z+3.6,yaw:Math.PI/2,facing:Math.PI/2}));
  if(process.env.PARISH_ACTIVITIES){
    const visit=async (building,n,hour)=>{
      await page.evaluate(({building,n,hour})=>{
        const {car,route}=inspectRoad,site=route.churches[0],h=site.houses[building],r=h.rooms[n];
        car.datStartedAt=Date.UTC(2026,11,21,hour-7,site.life.delay+3)-car.datClock*90000;
        Object.assign(car.onFoot,{x:h.x+5*r.side,z:h.z+r.z,upperHouse:r.level?h.key:undefined,yaw:-r.side*Math.PI/2});
      },{building,n,hour});
    };
    const panel=page.locator('.parish-activity');
    const click=name=>panel.getByRole('button',{name,exact:true}).click({timeout:10000});
    await visit(0,4,8);
    await click('Giáo lý Khai tâm');
    await click('Chờ bạn tự làm quen');
    await panel.getByText(/Thử chủ động/).waitFor();
    await click('Đến chào và mời bạn ngồi cùng');
    await click('Xong');
    await visit(0,6,9);
    await click('Tập cùng ca đoàn');
    await page.evaluate(()=>{
      window.keysPlayed=[];
      const start=OscillatorNode.prototype.start;
      OscillatorNode.prototype.start=function(...args){
        if(this.type==='triangle')window.keysPlayed.push(Math.round(this.frequency.value));
        return start.apply(this,args);
      };
    });
    await testShot(page,{path:'test-results/phase-62.7/keys.png'});
    await click('Sol');
    await page.waitForTimeout(220);
    await panel.getByText(/Thử lại từ/).waitFor();
    for(const name of ['Đô','Mi','Sol','Mi','Đô']){
      await click(name);
      await page.waitForTimeout(180);
    }
    await panel.getByText(/Đúng giai điệu/).waitFor();
    assert.deepEqual(await page.evaluate(()=>window.keysPlayed.filter(hz=>[262,330,392].includes(hz))),[392,262,330,392,330,262]);
    await testShot(page,{path:'test-results/phase-62.7/choir.png'});
    await visit(1,3,10);
    await click('Phụ bếp');
    for(const task of ['Rửa tay','Nhặt rau','Rửa rau'])await click(task);
    await panel.getByText(/Đã hoàn thành/).waitFor();
    await visit(1,3,13);
    await page.waitForFunction(()=>!inspectRoad.car.roomVisit);
    await panel.waitFor({state:'hidden'});
    const levels=await page.evaluate(async()=>{
      const {rehearsalAudio}=await import('/src/game/parish-sound.js');
      const ctx=new OfflineAudioContext(2,48000,48000);
      const sound=rehearsalAudio(ctx,ctx.destination);
      sound.update({settings:{ambientVolume:100,roadVolume:100}},
        {x:0,z:0,datClock:0,rehearsal:{x:3,z:0,level:1,room:{level:1},inside:true}});
      const result=await ctx.startRendering();
      return [0,1].map(i=>result.getChannelData(i).reduce((a,v)=>a+v*v,0));
    });
    assert.ok(levels[1]>1&&levels[1]>levels[0]*2);
    console.log('Class, rehearsal, kitchen and closing time passed. Stereo energy',levels);
  }else if(process.env.ROOMS){
    for(const [id,index] of ids.map((id,i)=>[id,i])){
      const scenes=index?[[id,0,4,8.8]]:[['classroom',0,4,8.8],['office',0,0,9],['choir',0,6,9.2],['kitchen',1,3,10.7],['chapel',1,6,20.4],['meal',1,1,12]];
      for(const [name,building,n,hour] of scenes){
        await page.evaluate(({id,building,n,hour})=>{
          const {car,route}=inspectRoad;
          const site=route.churches.find(c=>c.id===id),h=site.houses[building],r=h.rooms[n];
          window.house=h;
          car.datStartedAt=Date.UTC(2026,11,21,0)+(hour-7)*3600000-car.datClock*90000;
          Object.assign(car.onFoot,{x:h.x+2.8*r.side,z:h.z+r.z,upperHouse:r.level?h.key:undefined});
          window.parishCamera={x:h.x+r.side*(h.half-2.8),y:site.y+r.level*4,z:h.z+r.z,eye:[-r.side*(h.half-7.18),2.38,2.66],aim:1.16};
        },{id,building,n,hour});
        await page.waitForFunction(n=>house.occupants?.some(a=>a.room===house.rooms[n]),n);
        await shot(name);
      }
    }
  }else await shot('classroom');
  }
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
