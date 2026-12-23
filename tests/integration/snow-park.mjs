import {testShot} from './media.mjs';
import {stops,loopSeconds} from '../../src/game/sky-loop.js';
import {rides,snowPark} from '../../src/game/winter.js';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5609,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const bench=!!process.env.PARK_BENCH;
  const page=await browser.newPage(bench?{viewport:{width:844,height:390},hasTouch:true,deviceScaleFactor:2}:{viewport:{width:1440,height:960}});
  if(process.env.RIVER_DIVE||process.env.RIVER_LAP)await page.setViewportSize({width:800,height:540});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(bench=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:bench?'low':'normal',christmas:true,adaptive:false,autoGraphics:false,engineSound:true}));
  },bench);
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([^;]+;/,"$&window.inspectRoad={car,route,setView,view,weather,setWeather};")});
  });
  // Fixed view from the path beside the lake.
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text())
      .replace('while (remaining.current >= dt)', 'window.steerRiver?.(control); while (remaining.current >= dt)')
      .replace('camera.zoom = photo',`
      if(window.riverPose){
        const {x,yaw,orbit,depth}=window.riverPose;
        Object.assign(car.onFoot,{x,z:737,yaw,facing:yaw,dive:{depth,start:car.datClock-1}});
        drag.reset();
        drag.update(false,0);
        drag.move(-orbit,0,2*Math.PI,1);
      }
      window.cabinCamera=camera;window.riverDrag=drag;window.renderStats=gl.info.render;window.resources=gl.info.memory;
      if(window.winterCamera){
        const {x,y,z,eye,aim}=window.winterCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x,y+aim,z);
        camera.fov=x===-548?63:52;
      }
      camera.zoom = photo`)});
  });
  page.setDefaultTimeout(45000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  await page.locator('.world-open:not(.gps-pilot)').first().click();
  if(process.env.PARK_MAP){
    assert.match(await page.title(),/Việt Nam Life/);
    const enter=()=>page.getByRole('button',{name:'Bản đồ công viên',exact:true}).click();
    await enter();
    const guide=page.locator('.sen-guide');
    await guide.waitFor();
    assert.equal(await guide.locator('svg g[role=button]').count(),27);
    await testShot(guide,{path:'test-results/winter/map-sen.jpg'});
    await guide.getByRole('searchbox').fill('bao tim');
    await guide.locator('footer button').click();
    await page.waitForSelector('.gps-pilot');
    assert.match(await page.locator('.gps-distance').innerText(),/Bão tím/);
    await page.keyboard.press('m');
    await enter();
    await page.setViewportSize({width:390,height:844});
    await guide.getByLabel('Chọn Cáp treo Vịnh Ngọc').click();
    await testShot(page,{path:'test-results/winter/map-mobile.jpg'});
    await guide.locator('footer button').click();
    await page.setViewportSize({width:1280,height:780});
    await page.evaluate(()=>Object.assign(inspectRoad.car,{x:-537,z:320,gear:'P',speed:0,handbrake:true}));
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    await page.locator('.world-service').filter({hasText:'Cáp treo'}).first().waitFor();
    await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:-562.5,z:307}));
    await page.getByText(/Đã tới quầy 12/).waitFor();
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.admission?.id==='cable');
    assert.deepEqual(errors,[]);
    console.log('Park map, search, vehicle GPS, on-foot GPS and queue passed');
  }else{
  await page.getByText('GPS sân tuyết Hồ Sen',{exact:true}).click();
  await page.locator('.gps-pilot').click();
  await page.waitForFunction(()=>Math.abs(inspectRoad.car.speed)>.12);
  await page.keyboard.down('ArrowDown');
  await page.waitForSelector('.gps-pilot[aria-pressed=false]');
  await page.keyboard.up('ArrowDown');
  await page.evaluate(()=>{inspectRoad.car.handbrake=true});
  if(!process.env.PARADE&&!process.env.NIGHT_MARKET)await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
  if(process.env.WILDLIFE){
    await page.evaluate(()=>Object.assign(inspectRoad.car,{x:-518,z:628,gear:'P',speed:0}));
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    const at=(x,z,yaw=Math.PI,h=12)=>page.evaluate(({x,z,yaw,h})=>{
      const c=inspectRoad.car;
      c.datStartedAt=Date.UTC(2026,5,21,h-7)+(2-c.datClock)*90000;
      Object.assign(c.onFoot,{x,z,yaw,facing:yaw});
    },{x,z,yaw,h});
    const shot=async name=>{
      await page.waitForTimeout(650);
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/zoo-'+name+'.jpg'});
    };
    if(!process.env.RESERVE_ONLY){
      await at(-606,648);
      await shot('gate');
      await page.keyboard.press('Enter');
      await page.waitForFunction(()=>inspectRoad.car.onFoot.admission?.stage==='counter');
      await page.keyboard.press('Enter');
      await page.waitForFunction(()=>inspectRoad.car.onFoot.z>658.95&&!inspectRoad.car.onFoot.admission);
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance),590000);
      await page.keyboard.down('w');
      await page.waitForFunction(()=>inspectRoad.car.onFoot.z>663);
      await page.keyboard.up('w');
      await shot('walk');
      await at(-602,674,-Math.PI/2);
      await shot('giraffe');
      await at(-598.3,672,-Math.PI/2);
      await page.keyboard.press('Enter');
      await page.waitForFunction(()=>inspectRoad.car.feed?.i===1);
      await page.waitForFunction(()=>inspectRoad.car.datClock-inspectRoad.car.feed.start>2.6);
      await shot('feed');
      await at(-601,762);
      await shot('gallery');
      await at(-602,778,-Math.PI/2);
      await shot('tank');
      await page.waitForFunction(()=>inspectRoad.car.datClock-inspectRoad.car.feed.start>7);
      await at(-598.2,778,-Math.PI/2);
      await page.keyboard.press('Enter');
      await page.waitForFunction(()=>inspectRoad.car.feed.i===9&&inspectRoad.car.datClock-inspectRoad.car.feed.start>2.6);
      await shot('fish');
      await at(-601,805);
      await shot('show');
      await at(-608,805.6);
      await page.keyboard.press('Enter');
      await page.waitForFunction(()=>inspectRoad.car.onFoot.activity?.seat?.arena);
      await shot('rings');
      await page.evaluate(()=>{const c=inspectRoad.car;c.datStartedAt=Date.UTC(2026,5,21,5)+(8.5-c.datClock)*90000});
      await shot('ball');
      await page.keyboard.press('Enter');
      await page.waitForFunction(()=>!inspectRoad.car.onFoot.activity);
    }
    await at(-585.45,807.5);
    await page.keyboard.down('Shift');
    await page.keyboard.down('w');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.z>837,null,{timeout:90000});
    await page.keyboard.up('w');
    await page.keyboard.up('Shift');
    await at(-587,845);
    await shot('reserve');
    for(const [name,z,side] of [['rhino',870,1],['hippo',870,-1],['tiger',898,1],['kangaroo',926,1],['croc',954,1],['ostrich',954,-1],['camel',898,-1],['bear',926,-1],['jelly',982,1],['coral',982,-1]]){
      await at(-576-side,z,side*Math.PI/2);
      await shot(name);
    }
    assert.deepEqual(errors,[]);
    console.log('Wildlife ticket, entry, habitats, aquarium and show passed');
  }else if(process.env.FESTIVAL){
    await page.evaluate(()=>Object.assign(inspectRoad.car,{x:-537,z:320,gear:'P',speed:0}));
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    if(process.env.PARK_PAIR){
      for(const kind of ['cable','yacht']){
        await page.evaluate(async kind=>{
          const {pairUp,stepPair,leavePair}=await import('/src/game/park-pair.js');
          const c=inspectRoad.car,p=c.onFoot;
          leavePair(c);
          Object.assign(p,{x:-554,z:302});
          const now=Date.now(),id='guest';
          const f={get at(){return performance.now()},foot:{x:-555,z:302}};
          c.convoy={room:{sessionId:'host'},team:{members:[{id}]},blocked:[],connected:true,peers:new Map([[id,f]])};
          if(!pairUp(c,id,kind,now-24000))throw Error('invite');
          f.park={...p.ride.park,to:'host',start:now-20000};
          stepPair(c,now);
          if(!p.ride?.inside)throw Error(kind+" "+c.notice);
        },kind);
        await page.waitForFunction(()=>inspectRoad.car.onFoot.ride?.inside);
        await page.waitForTimeout(750);
        assert.ok(await page.evaluate(()=>{
          const p=inspectRoad.car.onFoot;
          return p.ride?.friend&&Math.hypot(p.x-p.ride.friend.x,p.z-p.ride.friend.z)>1&&
            window.cabinCamera.position.toArray().every(Number.isFinite);
        }));
      }
      await page.evaluate(async()=>{
        const c=inspectRoad.car;
        (await import('/src/game/park-pair.js')).leavePair(c);
        delete c.convoy;
      });
      console.log('Pair seats and camera passed');
    }
    const laps=Number(process.env.PARK_LAPS||0);
    const cdp=laps&&await page.context().newCDPSession(page);
    const history=[];
    for(let lap=0;lap<(laps||1);lap++){
    for(const place of laps?['beach','plaza','yacht','cable']:bench?['beach','plaza']:['beach','plaza','yacht','cable','family']){
      await page.evaluate(({place,age})=>{
        const c=inspectRoad.car,p=c.onFoot;
        delete p.ride;
        if(place==='cable'){
          c.datClock=Math.ceil(c.datClock/24)*24+age;
          p.ride={id:'cable',start:c.datClock-age};
        }else if(place==='yacht'){
          c.datClock=140;
          p.ride={id:'yacht',index:0,start:120};
        }else{
          const yaw=place==='plaza'?0:-Math.PI/2;
          Object.assign(p,{x:place==='plaza'?-561:-903,z:place==='plaza'?628:830,yaw,facing:yaw});
        }
        c.datStartedAt=Date.UTC(2026,11,21,place==='family'?5:13)+(5.7-c.datClock)*90000;
      },{place,age:stops[1].age-14});
      await page.waitForTimeout(720);
      if(['yacht','cable'].includes(place)){
        await page.waitForFunction(()=>inspectRoad.car.onFoot.ride.inside);
      }
      if(bench){
        const metrics=await page.evaluate(async()=>{
          const samples=[],c=inspectRoad.car;
          for(let i=0;i<54;i++){
            c.datStartedAt=Date.UTC(2026,11,21,13)+(14+i%30*.08-c.datClock)*90000;
            const now=await new Promise(requestAnimationFrame);
            const {calls,triangles,points}=window.renderStats;
            samples.push({now,calls,triangles,points});
          }
          const run=samples.slice(9);
          const ms=run.map((s,i)=>s.now-samples[i+8].now).sort((a,b)=>a-b);
          const avg=k=>Math.round(run.reduce((sum,s)=>sum+s[k],0)/run.length);
          return {median:ms[22],p95:ms[42],calls:avg('calls'),triangles:avg('triangles'),points:avg('points')};
        });
        console.log(place,metrics);
        if(laps){
          assert.ok(metrics.calls>0&&metrics.median>0);
          continue;
        }
        assert.ok(metrics.points>0);
      }
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/show-'+place+'.jpg'});
    }
    if(laps){
      await cdp.send('HeapProfiler.collectGarbage');
      const {usedSize}=await cdp.send('Runtime.getHeapUsage');
      history.push({...await page.evaluate(()=>({...window.resources})),heapMB:Math.round(usedSize/1048576)});
      console.log('lap',lap+1,history.at(-1));
    }
    }
    if(history.length>1){
      for(const key of ['geometries','textures','heapMB'])
        assert.ok(history.at(-1)[key]<=history[0][key]*1.15+5,key+' growth');
    }
    assert.deepEqual(errors,[]);
    if(bench&&!laps){
      const levels=await page.evaluate(async()=>{
        const {createExamAudio}=await import('/src/exam-audio.js');
        const player=createExamAudio();
        const old=AudioParam.prototype.setTargetAtTime;
        const gains=[];
        let recording=false;
        AudioParam.prototype.setTargetAtTime=function(value,now,tau){
          if(recording&&tau===.035)gains.push(value);
          return old.call(this,value,now,tau);
        };
        try{
          player.enable();
          player.mix(0,false);
          await new Promise(resolve=>setTimeout(resolve,150));
          const scene={biome:'coast',route:{district:true},settings:{ambientVolume:70},
            time:2,hour:20+1.7/40,listener:{x:-561,z:616}};
          recording=true;
          player.ambient(scene);
          player.ambient(scene);
          player.ambient(null);
          player.ambient(scene);
          scene.settings.ambientVolume=0;
          player.ambient(scene);
          return gains;
        }finally{
          AudioParam.prototype.setTargetAtTime=old;
          player.close();
        }
      });
      assert.equal(levels.length,4);
      assert.ok(levels[0]>0&&levels[0]===levels[2]&&levels[1]===0&&levels[3]===0);
      console.log('Fireworks gain, pause, resume and mute passed');
    }
    console.log('Night festival views passed');
  }else if(process.env.ISLANDS){
    await page.evaluate(()=>Object.assign(inspectRoad.car,{x:-537,z:320,gear:'P',speed:0}));
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    const shot=async name=>{
      await page.waitForTimeout(550);
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/is-'+name+'.jpg'});
    };
    await page.evaluate(age=>{
      const c=inspectRoad.car;
      c.datStartedAt=Date.UTC(2026,5,21,5)-c.datClock*90000;
      c.onFoot.ride={id:'cable',origin:{x:-554,z:302,yaw:0,facing:0},start:c.datClock-age};
    },stops[1].age-7);
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.voyage);
    await shot('station');
    await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:-900,z:830,yaw:-Math.PI/2,facing:-Math.PI/2}));
    await shot('beach');
    await page.keyboard.down('w');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.water?.depth===1);
    await page.keyboard.up('w');
    await shot('swim');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.dive?.depth>.99&&window.cabinCamera.position.y<-.4);
    await shot('reef');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.dive);
    await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:-955,z:825,yaw:Math.PI/2,facing:Math.PI/2,water:null}));
    await shot('port');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.admission?.stage==='counter');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.ride?.id==='yacht');
    await page.evaluate(()=>{const c=inspectRoad.car;c.datClock=c.onFoot.ride.start+19});
    await shot('yacht');
    await page.evaluate(()=>{const c=inspectRoad.car;c.datClock=c.onFoot.ride.start+60});
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.ride);
    assert.equal(await page.evaluate(()=>inspectRoad.car.onFoot.z),630);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance),570000);
    await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:-1115,z:630}));
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.ride?.id==='cable');
    await page.evaluate(end=>{const c=inspectRoad.car;c.datClock=c.onFoot.ride.start+end},loopSeconds);
    await page.waitForFunction(()=>!inspectRoad.car.voyage);
    assert.equal(await page.evaluate(()=>inspectRoad.car.onFoot.x),-554);
    assert.deepEqual(errors,[]);
    console.log('Island stop, swimming, yacht ticket, crossing and cable return passed');
  }else if(process.env.NIGHT_MARKET){
    await page.evaluate(()=>{Object.assign(inspectRoad.car,{x:-518,z:628,gear:'P',speed:0})});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    const at=(x,z,h)=>page.evaluate(({x,z,h})=>{
      const c=inspectRoad.car;
      c.datStartedAt=Date.UTC(2026,5,21,h-7)-c.datClock*90000;
      Object.assign(c.onFoot,{x,z,yaw:0,facing:0});
    },{x,z,h});
    const shot=async name=>{
      await page.waitForTimeout(550);
      await testShot(page,{path:'test-results/phase-63.15/'+name+'.jpg',quality:88});
    };
    await at(-502,619.5,11);
    await page.locator('.seat-button:has-text("Mở 18h")').waitFor();
    await at(-491,625,20);
    await shot('night');
    await at(-502,619.5,20);
    await page.locator('.seat-button:has-text("Ăn đêm")').click();
    await shot('food');
    await page.getByRole('button',{name:/Xiên nướng/}).click();
    await page.waitForFunction(()=>inspectRoad.car.onFoot.order?.phase==='snack');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.order);
    await at(-469,619.5,20);
    await page.locator('.seat-button:has-text("Mua quà")').click();
    await shot('shop');
    await page.getByRole('button',{name:/Thỏ Sen bông/}).click();
    await page.waitForFunction(()=>inspectRoad.car.onFoot.order?.phase==='souvenir');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.order);
    await page.keyboard.press('Enter');
    await page.getByRole('button',{name:/Thỏ Sen bông.*Đã có/}).waitFor();
    assert.ok(await page.getByRole('button',{name:/Thỏ Sen bông/}).isDisabled());
    await page.getByText('Để sau',{exact:true}).click();
    const profile=await page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
    assert.equal(profile.balance,550000);
    assert.ok(profile.driver_life.souvenirs.bunny);
    const station=await page.evaluate(async()=>{
      const {parkPlaces}=await import('/src/game/park-guide.js');
      return parkPlaces.find(p=>p.id==='coaster');
    });
    await page.evaluate(()=>inspectRoad.setWeather('clear'));
    await at(station.x,station.z,1);
    await page.locator('.seat-button:has-text("Bảo trì")').click();
    assert.ok(!await page.evaluate(()=>inspectRoad.car.onFoot.admission));
    await shot('maintenance');
    await at(station.x,station.z,6);
    await page.locator('.seat-button:has-text("Xếp hàng")').waitFor();
    assert.deepEqual(errors,[]);
    await page.evaluate(()=>inspectRoad.setWeather('rain'));
    await page.locator('.seat-button:has-text("Tạm dừng do mưa")').click();
    assert.ok(!await page.evaluate(()=>inspectRoad.car.onFoot.admission));
    await shot('rain');
    await page.evaluate(()=>inspectRoad.setWeather('clear'));
    await page.locator('.seat-button:has-text("Xếp hàng")').click();
    await page.waitForFunction(()=>inspectRoad.car.onFoot.admission?.stage==='line');
    await page.evaluate(()=>inspectRoad.setWeather('rain'));
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.admission);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance),550000);
    assert.deepEqual(errors,[]);
    console.log('Night market, souvenirs, weather and maintenance passed');
  }else if(process.env.RESORT){
    await page.addStyleTag({content:'.sen-service,.sen-service *,.sen-status,.sen-status *{visibility:visible!important}'});
    await page.evaluate(()=>{Object.assign(inspectRoad.car,{x:-518,z:628,gear:'P',speed:0})});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    const at=async(x,z,yaw=0)=>page.evaluate(({x,z,yaw})=>{
      const c=inspectRoad.car;
      c.datStartedAt=Date.UTC(2026,5,21,5)-c.datClock*90000;
      Object.assign(c.onFoot,{x,z,yaw,facing:yaw});
    },{x,z,yaw});
    const shot=async name=>{
      await page.waitForTimeout(520);
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/sen-'+name+'.jpg'});
    };
    await at(-497,615);
    await shot('street');
    await at(-497,610);
    await page.keyboard.press('Enter');
    await page.locator('.sen-service').waitFor();
    await shot('menu');
    await page.getByText('Cơm gà lá sen',{exact:false}).first().click();
    await page.waitForFunction(()=>inspectRoad.car.onFoot.order?.phase==='eat');
    await shot('meal');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.order);
    await at(-481,636,Math.PI);
    await shot('lobby');
    await at(-481,645.6,Math.PI);
    await page.keyboard.press('Enter');
    await page.locator('.sen-service').waitFor();
    await shot('booking');
    await page.locator('.sen-service button').first().click();
    await page.waitForFunction(()=>inspectRoad.car.roomKey==='garden'&&!inspectRoad.car.onFoot.order);
    await at(-499,659,Math.PI);
    await page.keyboard.down('w');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.z>=667.85);
    await page.keyboard.up('w');
    await shot('room');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>!inspectRoad.car.roomKey);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance),435000);
    assert.deepEqual(errors,[]);
    console.log('Dining, check-in, room access, sleep and checkout passed');
  }else if(process.env.PARADE){
    await page.evaluate(()=>{Object.assign(inspectRoad.car,{x:-537,z:320,gear:'P',speed:0})});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    await page.evaluate(()=>{
      const c=inspectRoad.car;
      c.datClock=2;
      c.datStartedAt=Date.UTC(2026,5,21,4);
      Object.assign(c.onFoot,{x:-560.2,z:422.6,yaw:Math.PI,facing:Math.PI});
    });
    const tip=page.locator('.parade-tip');
    await tip.waitFor();
    const shot=name=>testShot(page,{path:'test-results/phase-63.14/'+name+'.jpg',quality:86});
    await page.waitForTimeout(750);
    await shot('parade');
    await tip.click();
    await page.waitForFunction(()=>document.querySelector('.photo-stage canvas')?.width>0);
    await page.waitForTimeout(520);
    await shot('souvenir');
    await page.getByRole('button',{name:'Lưu vào album'}).click();
    await page.getByText('Đã lưu · Vườn cổ tích').waitFor();
    const album=page.getByRole('button',{name:'Album',exact:true});
    await album.click();
    const card=page.locator('.travel-grid button');
    await card.waitFor();
    await page.getByLabel('Đóng album').click();
    await album.click();
    await card.click();
    await page.waitForFunction(()=>document.querySelector('.travel-detail img')?.naturalWidth>0);
    await shot('album');
    assert.equal(await page.evaluate(async()=>{
      const {travelAlbum}=await import('/src/game/travel-album.js');
      return (await travelAlbum('another-profile','list')).length;
    }),0);
    await page.setViewportSize({width:390,height:844});
    await shot('mobile');
    await page.getByText('Xóa ảnh',{exact:true}).click();
    await page.getByText('Xác nhận xóa').click();
    await page.getByText(/Chưa có ảnh/).waitFor();
    await page.getByLabel('Đóng album').click();
    await page.getByLabel('Thoát điện ảnh').click();
    await page.evaluate(()=>{inspectRoad.car.datClock=34});
    await page.getByText(/Diễu hành · Rừng phiêu lưu/).waitFor();
    await page.setViewportSize({width:1280,height:800});
    await page.evaluate(()=>{
      const c=inspectRoad.car;
      Object.assign(c.onFoot,{x:-561,z:456,yaw:0,facing:0});
    });
    await page.waitForTimeout(500);
    await shot('march');
    await page.getByRole('button',{name:'Điện thoại',exact:true}).click();
    await page.getByRole('button',{name:'Máy ảnh',exact:true}).click();
    await page.getByRole('button',{name:'Lưu vào album'}).click();
    await page.getByText('Đã lưu · Rừng phiêu lưu').waitFor();
    await album.click();
    await card.click();
    const exported=page.waitForEvent('download');
    await page.getByText('Tải JPG',{exact:true}).click();
    assert.match((await exported).suggestedFilename(),/\.jpg$/);
    assert.deepEqual(errors,[]);
    console.log('Parade, souvenir, album, isolation, deletion and mobile passed');
  }else if(process.env.RIVER_LAP){
    await page.evaluate(()=>{Object.assign(inspectRoad.car,{x:-537,z:320,gear:'P',speed:0})});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    const vertical=process.env.RIVER_DRAG==='both'?1:process.env.RIVER_DRAG==='reverse'?-1:0;
    const rotate=!!process.env.RIVER_DRAG;
    if(rotate){
      await page.mouse.move(400,270);
      await page.mouse.down();
    }
    await page.evaluate(async ({rotate,vertical})=>{
      const canvas=document.querySelector('.dat-viewport canvas[data-engine]');
      if(rotate&&!canvas.hasPointerCapture(1))throw Error('Camera did not capture mouse');
      const {swimAction}=await import('/src/game/swimming.js');
      const car=inspectRoad.car,p=car.onFoot;
      Object.assign(p,{x:-538,z:737,yaw:0,facing:Math.PI});
      const lap=window.lap={angle:0,frames:0,dives:[],rises:[],riseStats:[],exits:[],dragStats:{},outside:0,maxStep:0,maxTurn:0};
      let previous,angle=0;
      window.steerRiver=input=>{
        const a=(p.x+555)/17,b=(p.z-737)/25,r=Math.hypot(a,b);
        const next=Math.atan2(b,a);
        lap.angle+=Math.atan2(Math.sin(next-angle),Math.cos(next-angle));
        angle=next;
        const phase=lap.angle%Math.PI,side=lap.angle<Math.PI?1:-1;
        if(lap.angle>=2*Math.PI){lap.done=true;delete window.steerRiver;return}
        if(!p.water)return;
        if(p.water.id!=='river'||p.bank)throw Error('Left river');
        if(lap.dives.length<=(side===1?0:1)&&phase>.79&&swimAction(car,()=>true))lap.dives.push(lap.angle);
        const target=1+side*Math.min(.179,Math.max(0,Math.min(phase-.85,2.28-phase)*.32));
        const radial=Math.max(-2,Math.min(2,(target-r)*90));
        const vx=-17*b*.155+radial*a/r-p.water.vx,vz=25*a*.155+radial*b/r-p.water.vz;
        Object.assign(input,{right:vx/2.4,brake:vz/2.4,sprint:true});
        const camera=window.cabinCamera,c=camera.position,q=camera.quaternion;
        const radius=Math.hypot((c.x+555)/17,(c.z-737)/25);
        if(c.y<p.water.surface&&(radius<=.78||radius>=1.22*Math.cos(Math.PI/96)))lap.outside++;
        if(p.dive?.up!=null&&lap.rises.length<lap.dives.length)lap.rises.push([lap.angle,r,p.water.depth]);
        const {yaw,tilt}=window.riverDrag;
        if(previous){
          const step=c.distanceTo(previous.c),turn=2*Math.acos(Math.min(1,Math.abs(q.dot(previous.q))))*180/Math.PI;
          if(previous.rising&&!p.dive)lap.exits.push({step,turn,tilt});
          if(rotate&&p.dive){
            const key=(side===1?'outer':'inner')+(p.dive.up==null?'Dive':'Rise');
            const stats=lap.dragStats[key]??={frames:0,drag:0,vertical:0,step:0,turn:0,maxTiltInput:0,maxInput:0,maxResidual:0,maxArmChange:0};
            // Undo the horizontal pointer rotation before measuring camera rotation.
            const dy=yaw-previous.yaw;
            const corrected=q.clone().premultiply(q.clone().setFromAxisAngle({x:0,y:1,z:0},-dy));
            const residual=corrected.angleTo(previous.q)*180/Math.PI;
            const arm=Math.hypot(c.x-p.x,c.z-p.z);
            stats.frames++;
            const pitchInput=Math.abs(tilt-previous.tilt)*180/Math.PI;
            stats.vertical+=pitchInput;
            stats.maxTiltInput=Math.max(stats.maxTiltInput,pitchInput);
            if(step>stats.step){
              stats.step=step;
              stats.peak=[lap.angle,tilt,previous.c.toArray(),c.toArray()];
            }
            stats.turn=Math.max(stats.turn,turn);
            stats.drag+=Math.abs(dy)*180/Math.PI;
            stats.maxInput=Math.max(stats.maxInput,Math.abs(dy)*180/Math.PI);
            stats.maxResidual=Math.max(stats.maxResidual,residual);
            stats.maxArmChange=Math.max(stats.maxArmChange,Math.abs(arm-previous.arm));
          }
          if(p.dive?.up!=null){
            const stats=lap.riseStats[lap.rises.length-1]??={frames:0,step:0,turn:0,speed:0,angularSpeed:0};
            const dt=car.datClock-previous.t;
            stats.frames++;
            stats.step=Math.max(stats.step,step);
            stats.turn=Math.max(stats.turn,turn);
            if(dt>0){
              stats.speed=Math.max(stats.speed,step/dt);
              stats.angularSpeed=Math.max(stats.angularSpeed,turn/dt);
            }
          }
          if(step>lap.maxStep){lap.maxStep=step;lap.stepAt=[lap.angle,p.dive?.depth,previous.c.toArray(),c.toArray()]}
          if(turn>lap.maxTurn){lap.maxTurn=turn;lap.turnAt=[lap.angle,p.dive?.depth]}
        }
        previous={rising:p.dive?.up!=null,c:c.clone(),q:q.clone(),t:car.datClock,yaw,tilt,arm:Math.hypot(c.x-p.x,c.z-p.z)};
        if(rotate){
          // Sweep across each bend during the dive and back through the bank direction on ascent.
          const envelope=Math.min(1,Math.max(0,Math.min(phase-.47,2.05-phase)*4));
          const offset=Math.sin((phase-1.48)*8)*envelope;
          const pitch=vertical*side*132*Math.sin((phase-1.52)*14)*envelope;
          canvas.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,pointerType:'mouse',buttons:1,
            clientX:400+side*185*offset,clientY:270+pitch,bubbles:true}));
        }
        lap.frames++;
      };
    },{rotate,vertical});
    for(let i=1;i<=4;i++){
      await page.waitForFunction(i=>lap.done||lap.angle>=i*Math.PI/2||lap.frames>6500,i,{timeout:120000});
      const lap=await page.evaluate(()=>window.lap);
      console.log(i,i===4?JSON.stringify(lap):lap.frames);
      assert.ok(lap.frames<=6500);
    }
    const lap=await page.evaluate(()=>window.lap);
    if(rotate){
      await page.mouse.up();
      assert.equal(Object.keys(lap.dragStats).length,4);
      for(const stats of Object.values(lap.dragStats)){
        assert.ok(stats.drag>45);
        if(vertical)assert.ok(stats.vertical>45);
      }
    }
    assert.equal(lap.rises.length,2);
    assert.equal(lap.exits.length,2);
    for(const exit of lap.exits)assert.ok(exit.step<.5,JSON.stringify(exit));
    assert.equal(lap.outside,0);
    assert.deepEqual(errors,[]);
  }else if(process.env.RIVER_DIVE){
    await page.evaluate(()=>{Object.assign(inspectRoad.car,{x:-537,z:320,gear:'P',speed:0})});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    for(const [side,x,yaw] of [
      ['outer',-535.25,Math.PI/2],['inner',-540.75,-Math.PI/2],
      ['outer-rise',-534.8,Math.PI/2],['inner-rise',-541.2,-Math.PI/2]
    ]){
      await page.evaluate(({x,yaw})=>{
        delete window.riverPose;
        Object.assign(inspectRoad.car.onFoot,{x:-538,z:737,yaw,facing:yaw});
      },{x,yaw});
      await page.waitForFunction(()=>inspectRoad.car.onFoot.water?.id==='river');
      if(side==='outer'){
        await page.keyboard.press('Enter');
        await page.waitForFunction(()=>inspectRoad.car.onFoot.dive?.depth>.8&&cabinCamera.position.y<0);
      }
      // Hold the swimmer against the current while rotating through one full turn.
      const radii=await page.evaluate(async ({x,yaw})=>{
        const radii=[];
        const depth=Math.min(1,(.22-Math.abs((x+555)/17-1))*14);
        for(let i=32;i>=0;i--){
          window.riverPose={x,yaw,depth,orbit:i*Math.PI/16};
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
          const c=cabinCamera.position;
          const delta=Math.atan2(c.x-x,c.z-737)-yaw-riverPose.orbit;
          const height=c.y-inspectRoad.car.onFoot.water.surface;
          if(depth<.5&&i===0&&height<2)throw Error('Insufficient clearance '+height);
          if((depth>.75&&height>=0)||Math.cos(delta)<.99995)throw Error('Camera pose mismatch '+i+' '+c.toArray());
          radii.push(Math.hypot((c.x+555)/17,(c.z-737)/25));
        }
        return radii;
      },{x,yaw});
      console.log(side,Math.min(...radii),Math.max(...radii));
      assert.ok(radii.every(r=>r>.78&&r<1.22*Math.cos(Math.PI/96)));
      const canvas=page.locator('.dat-viewport canvas[data-engine]').first();
      await testShot(canvas,{path:'test-results/winter/river-'+side+'.jpg'});
      if(side.endsWith('-rise')){
        await page.evaluate(()=>{delete window.riverPose});
        await page.waitForFunction(()=>!inspectRoad.car.onFoot.dive&&cabinCamera.position.y>inspectRoad.car.onFoot.water.surface);
        await testShot(canvas,{path:'test-results/winter/river-'+side+'-after.jpg'});
      }
    }
    assert.deepEqual(errors,[]);
  }else if(process.env.AQUA){
    await page.evaluate(()=>{Object.assign(inspectRoad.car,{x:-537,z:320,gear:'P',speed:0})});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    const shot=async name=>{
      await page.waitForTimeout(650);
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/aqua-'+name+'.jpg'});
    };
    await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:-555,z:649.25,yaw:Math.PI,facing:Math.PI}));
    await page.waitForSelector('.seat-button:has-text("Nhảy xuống hồ")',{state:'attached'});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.bank?.kind==='jump');
    await shot('jump');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.water?.depth>.9);
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.dive?.depth>.99&&window.cabinCamera.position.y<0);
    await shot('dive');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.dive?.breath>.1);
    await shot('breath');
    await page.keyboard.down('s');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.bank?.kind==='climb');
    await page.keyboard.up('s');
    await shot('climb');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.bank&&!inspectRoad.car.onFoot.water);
    for(const [x,z,eye,id] of [[-555,660,[26,26,-32],'lap'],[-555,689,null,'wave'],[-572,737,[36,45,-32],'river'],[-555,790,[36,36,47],null]]){
      await page.evaluate(({x,z,eye})=>{
        const c=inspectRoad.car;
        Object.assign(c.onFoot,{x,z,yaw:Math.PI,facing:Math.PI});
        c.datStartedAt=Date.UTC(2026,5,21,5)-c.datClock*90000;
        window.winterCamera=eye?{x:-555,y:0,z:z===790?812:z,eye,aim:z===790?6:0}:null;
      },{x,z,eye});
      await shot(id??'slides');
      assert.equal(await page.evaluate(()=>inspectRoad.car.onFoot.water?.id??null),id);
    }
    await page.evaluate(()=>{
      window.winterCamera=null;
      Object.assign(inspectRoad.car.onFoot,{x:-561,z:791});
    });
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.admission?.joined);
    await page.evaluate(()=>{const c=inspectRoad.car;c.datClock=c.onFoot.admission.service+.04});
    await page.waitForFunction(()=>inspectRoad.car.onFoot.admission?.stage==='counter');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.slide?.lane.id==='sunburst');
    await page.evaluate(()=>{const c=inspectRoad.car;c.datClock=c.onFoot.slide.start+9});
    await shot('down');
    await page.evaluate(()=>{const c=inspectRoad.car;c.datClock=c.onFoot.slide.start+15.01});
    await page.waitForFunction(()=>inspectRoad.car.onFoot.water?.id==='landing');
    await shot('splash');
    await page.keyboard.down('w');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.water?.stroke>.8);
    await shot('swim');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.water);
    await page.keyboard.up('w');
    assert.ok(await page.evaluate(()=>inspectRoad.car.onFoot.z>846));

    assert.deepEqual(errors,[]);
    console.log('Pools, river, ticket, slide and landing passed');
  }else if(process.env.AVENUE){
    await page.evaluate(()=>Object.assign(inspectRoad.car,{x:-537,z:320,gear:'P',speed:0}));
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    await page.evaluate(()=>{const {car}=inspectRoad;Object.assign(car.onFoot,{x:-553,z:326});car.parkPass=true});
    for(const [z,hour,eye] of [[394,9,[0,3,-6]],[424,9,[31,33,-44]],[470,12,[0,3,-33]],[520,14,[0,3,-29]],[568,19,[0,3,-29]],[616,19,[12,21,-39]]]){
      await page.evaluate(({z,hour,eye})=>{
        const {car}=inspectRoad;
        window.winterCamera={x:-561,y:0,z,eye,aim:3};
        Object.assign(car.onFoot,{x:-561,z,yaw:Math.PI});
        car.datStartedAt=Date.UTC(2026,11,24,hour-7)-car.datClock*90000;
      },{z,hour,eye});
      await page.waitForTimeout(1300);
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/avenue-'+z+'.jpg'});
      assert.ok(await page.evaluate(()=>inspectRoad.car.parkPass));
      console.log('Avenue',z);
    }
    assert.deepEqual(errors,[]);
  }else{
  for(const hour of [9,19]){
    await page.evaluate(hour=>{
      const {car}=inspectRoad;
      window.winterCamera={x:-582,y:0,z:320,eye:[66,46,-39],aim:4};
      Object.assign(car,{x:-537,z:320,yaw:Math.PI,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,24,hour-7)-car.datClock*90000});
    },hour);
    await page.waitForTimeout(1800);
    assert.equal(await page.evaluate(()=>inspectRoad.weather),'snow');
    await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/ho-sen-'+hour+'.jpg',quality:90});
  }
  await page.evaluate(()=>{
    const {car}=inspectRoad;
    window.winterCamera={x:-582,y:0,z:320,eye:[18,2.7,-4],aim:1.9};
    Object.assign(car,{x:-558,z:319,gear:'P',speed:0,handbrake:true});
  });
  await page.waitForTimeout(800);
  await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/snow.jpg',quality:90});
  await page.evaluate(()=>{
    const {car}=inspectRoad;
    car.datClock=6.25;
    car.datStartedAt=Date.UTC(2026,11,24,3)-car.datClock*90000;
    window.winterCamera={x:-568,y:0,z:314,eye:[5,3.2,7],aim:1.3};
  });
  await page.waitForTimeout(550);
  await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/tickets.jpg',quality:90});
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot);
  if(['entrance','cable'].includes(process.env.RIDE)){
    await page.evaluate(()=>{
      const {car}=inspectRoad;
      window.winterCamera={x:-548,y:0,z:316,eye:[16.1,5.1,0],aim:4.65};
      Object.assign(car.onFoot,{x:-544.5,z:311});
    });
    await page.waitForTimeout(900);
    await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/entrance.jpg',quality:90});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.admission?.id==='entrance');
    await page.evaluate(()=>{const c=inspectRoad.car;c.datClock=c.onFoot.admission.service+.04});
    await page.waitForFunction(()=>inspectRoad.car.onFoot.admission?.stage==='counter');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.parkPass&&!inspectRoad.car.onFoot.admission);
    console.log('Gate pass purchased');
  }
  for(const ride of rides){
    if(process.env.SEATS){
      if(ride.id==='cable'||process.env.LOTUS&&!ride.zone)continue;
      await page.evaluate(async ({ride,snowPark})=>{
        const {toggleRide}=await import('/src/game/winter.js');
        const {car}=inspectRoad;
        window.winterCamera=null;
        Object.assign(car.onFoot,{x:snowPark.x+ride.x,z:snowPark.z+ride.z,admission:{id:ride.id,stage:'enter'}});
        car.datClock=Math.ceil(car.datClock/ride.period)*ride.period;
        if(!toggleRide(car))throw Error('No seat');
      },{ride,snowPark});
    }else{
    if(process.env.PASS&&ride.id!=='coaster')continue;
    if(process.env.RIDE&&process.env.RIDE!==ride.id)continue;
    await page.evaluate(({ride,snowPark})=>{
      const {car}=inspectRoad;
      window.winterCamera=null;
      Object.assign(car.onFoot,{x:snowPark.x+ride.x,z:snowPark.z+ride.z});
      car.datClock=Math.ceil(car.datClock/ride.period)*ride.period+3;
      car.datStartedAt=Date.UTC(2026,11,24,3)-car.datClock*90000;
    },{ride,snowPark});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot?.admission?.stage==='line');
    await page.waitForFunction(()=>inspectRoad.car.onFoot?.admission?.joined);
    console.log(ride.id,'joined');
    const balance=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance);
    const before=await balance();
    await page.evaluate(()=>{const c=inspectRoad.car;c.datClock=c.onFoot.admission.service+.04});
    await page.waitForFunction(()=>inspectRoad.car.onFoot?.admission?.stage==='counter');
    if(process.env.PASS){
      await page.getByText('Trọn gói 300.000',{exact:false}).evaluate(el=>el.click());
    }else await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot?.admission?.stage==='exchange');
    console.log(ride.id,'paid');
    assert.equal(await balance(),before-(process.env.PASS?300000:ride.id==='cable'?50000:10000));
    if(ride.id==='coaster'){
      await page.waitForFunction(()=>inspectRoad.car.onFoot.admission.motion>.16);
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/payment.jpg',quality:90});
      await page.waitForFunction(()=>inspectRoad.car.onFoot.admission.stage==='scan');
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'test-results/winter/check.jpg',quality:90});
    }
    await page.waitForFunction(id=>inspectRoad.car.onFoot?.ride?.id===id,ride.id);
    }
    if(ride.id==='cable'){
      const viewport=page.locator('.dat-viewport canvas[data-engine]').first();
      await page.evaluate(()=>{const c=inspectRoad.car;c.datClock=c.onFoot.ride.start+1.25});
      await page.waitForFunction(()=>inspectRoad.car.onFoot.ride?.inside===false);
      await testShot(viewport,{path:'test-results/winter/cable-doors.jpg',quality:90});
      for(const [name,t] of [['city',.09],['bay',.56],['lighthouse',.67],['return',.89]]){
        await page.evaluate(age=>{
          const {car}=inspectRoad;
          car.datClock=car.onFoot.ride.start+age;
          car.datStartedAt=Date.UTC(2026,5,21,6)-car.datClock*90000;
        },t*loopSeconds);
        await page.waitForFunction(t=>inspectRoad.car.onFoot.ride?.progress>=t-.02,t);
        await page.waitForTimeout(1800);
        assert.ok(await page.evaluate(()=>inspectRoad.car.onFoot.ride.inside&&cabinCamera.fov===80));
        if(name==='lighthouse'){
          const rect=await viewport.boundingBox();
          await page.mouse.move(rect.x+.32*rect.width,rect.y+.47*rect.height);
          await page.mouse.down();
          await page.mouse.move(rect.x+.49*rect.width,rect.y+.51*rect.height,{steps:3});
          await page.mouse.up();
          await page.waitForTimeout(240);
        }
        await testShot(viewport,{path:'test-results/winter/inside-'+name+'.jpg',quality:90});
        if(name==='bay'){
          const rect=await viewport.boundingBox();
          const x=rect.x+rect.width*.24,y=rect.y+rect.height*.5;
          await page.mouse.move(x,y);
          const yaw=()=>page.evaluate(()=>cabinCamera.rotation.y-inspectRoad.car.onFoot.yaw);
          const before=await yaw();
          await page.mouse.down();
          await page.mouse.move(x+.5*rect.width,y,{steps:4});
          await page.mouse.up();
          await page.waitForFunction(a=>Math.cos(cabinCamera.rotation.y-inspectRoad.car.onFoot.yaw-a)<-.9,before);
          await page.mouse.dblclick(x,y);
          await page.waitForFunction(()=>Math.cos(cabinCamera.rotation.y-inspectRoad.car.onFoot.yaw)>.98);
          console.log('Cabin drag and reset passed');
        }
      }
      await page.evaluate(end=>{const c=inspectRoad.car;c.datClock=c.onFoot.ride.start+end-2.8},loopSeconds);
      await page.waitForFunction(()=>inspectRoad.car.onFoot.ride?.inside===false);
      await testShot(viewport,{path:'test-results/winter/cable-exit.jpg',quality:90});
      await page.waitForFunction(()=>!inspectRoad.car.onFoot.ride);
      assert.ok(await page.evaluate(()=>inspectRoad.car.parkPass));
      console.log('Cable returned');
      continue;
    }
    const seek=async (elapsed,phase)=>{
      await page.evaluate(age=>{
        const {car}=inspectRoad;
        car.datClock=car.onFoot.ride.start+age;
        car.datStartedAt=Date.UTC(2026,5,21,6)-car.datClock*90000;
      },elapsed);
      await page.waitForFunction(expected=>inspectRoad.car.onFoot.ride?.phase===expected,phase);
    };
    const canvas=page.locator('.dat-viewport canvas[data-engine]').first();
    await seek(2.86,'check');
    if(['coaster','ski','eagle','pumpkin'].includes(ride.id))await testShot(canvas,{path:'test-results/winter/check-'+ride.id+'.jpg'});
    await seek(5+(ride.id==='ski'?.64:.39)*(ride.period-9),'ride');
    await page.waitForFunction(()=>cabinCamera.fov===80&&inspectRoad.car.onFoot.ride.checked);
    await testShot(canvas,{path:'test-results/winter/'+ride.id+'.jpg',quality:90});
    if(ride.id==='wheel'||ride.id==='temple'){
      const rect=await canvas.boundingBox(),x=rect.x+rect.width*.23,y=rect.y+rect.height*.5;
      await page.mouse.move(x,y);
      await page.mouse.down();
      await page.mouse.move(x+rect.width*.5,y,{steps:4});
      await page.mouse.up();
      await page.waitForFunction(()=>Math.cos(cabinCamera.rotation.y)<-.95);
    }
    await seek(ride.period-3.66,'release');
    await seek(ride.period-1.8,'exit');
    await page.evaluate(end=>{const c=inspectRoad.car;c.datClock=c.onFoot.ride.start+end},ride.period);
    await page.waitForFunction(()=>!inspectRoad.car.onFoot?.ride);
    console.log(ride.name);
  }
  assert.deepEqual(errors,[]);
  }
  }
}finally{await browser?.close();await server.close()}
