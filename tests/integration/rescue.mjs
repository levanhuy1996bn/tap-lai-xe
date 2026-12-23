import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
import {guestAction,initialProfile,guestKey} from '../../src/game/career.js';

const cases={
  tow:['assist','Nhận bộ cứu hộ','Móc cáp cứu hộ','Tời xe gặp nạn'],
  flatbed:['assist','Nhận bộ cứu hộ','Hạ sàn trượt','Tời xe lên sàn','Thu sàn và khóa bánh'],
  ladder:['fire','Nhận thiết bị','Phun nước dập lửa','Nâng thang cứu hộ','Đưa người xuống'],
  fire:['fire','Nhận thiết bị','Dập lửa'],
  ambulance:['ambulance','Đón bệnh nhân','Bàn giao bệnh nhân'],
  refuse:['refuse','Nhận ca',...Array(2).fill(['Nâng thùng rác','Ép rác và hạ thùng']).flat(),'Kết ca'],
  sweeper:['sweep','Nhận ca',...Array(2).fill(['Quét mặt đường','Tưới rửa mặt đường']).flat(),'Kết ca']
};
const server=await createServer({server:{host:'127.0.0.1',port:5270,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  for(const model of process.argv.length>2?process.argv.slice(2):Object.keys(cases)){
    const [kind,...actions]=cases[model],vehicle='pro-'+model;
    const profile=guestAction({...initialProfile(),xp:6000,owned:[vehicle],vehicle},'accept',kind,'case-'+model);
    const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
    const errors=[];
    p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
    p.setDefaultTimeout(22000);
    try{
      await p.addInitScript(([key,value])=>{
        localStorage.setItem(key,JSON.stringify(value));
        localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',batterySaver:true}));
      },[guestKey,profile]);
      await p.route('**/src/simulator.jsx*',async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:(await response.text()).replace('const quality = QUALITY[props.settings.quality];','window.driveProps=props;const quality = QUALITY[props.settings.quality];')});
      });
      await p.goto(new URL('/nghe-nghiep/tiep-tuc',server.resolvedUrls.local[0]).href);
      await p.locator('.compact-drive').waitFor();
      await p.locator('.drive-loading').waitFor({state:'hidden'});
      for(const [i,label] of actions.entries()){
        console.log(model,label);
        if(i)await p.waitForFunction(()=>window.driveProps.mission&&!window.driveProps.mission.busy);
        await p.evaluate(()=>{
          const {session,mission}=window.driveProps;
          const {x,z,angle}=mission.target;
          Object.assign(session.current,{x,z,yaw:-angle-Math.PI/2,speed:0,gear:'P',handbrake:true,trafficQuality:'off'});
        });
        await p.getByRole('button',{name:label,exact:true}).click();
        if(label==='Nhận ca'||label==='Kết ca'){
          await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).active?.status!=='accepted',guestKey);
          continue;
        }
        await p.waitForFunction(()=>window.driveProps.mission.busy);
        if(process.env.CAPTURE){
          await p.waitForTimeout(Math.min(2450,await p.evaluate(()=>(window.driveProps.mission.operation?.duration??3500)*.55)));
          await testShot(p,{path:'/tmp/phase47-'+model+i+'.png'});
        }
        await p.waitForFunction(()=>!window.driveProps.mission.busy);
      }
      await p.locator('.job-receipt').waitFor();
      if(kind==='assist'){
        await p.getByRole('button',{name:'Đưa xe về gara'}).click();
        await p.waitForFunction(()=>window.driveProps.mission.haul);
        await p.evaluate(()=>{
          const {mission,session}=window.driveProps;
          if(session.current.operation.type!=='haul')throw Error('Missing load');
          Object.assign(session.current,{x:mission.target.x,z:mission.target.z,speed:0,gear:'P',handbrake:true});
        });
        await p.getByRole('button',{name:'Bàn giao xe tại gara'}).click({timeout:60000});
        await p.locator('.job-receipt').waitFor();
        assert.equal(await p.getByText('Đưa xe về gara').count(),0);
      }
      const result=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),guestKey);
      assert.equal(result.active,null);
      assert.equal(result.history.length,1);
      assert.equal(result.revision-profile.revision,['sweep','refuse'].includes(kind)?4:2);
      assert.deepEqual(errors,[]);
      console.log(model,'ok');
    }catch(e){console.log((await p.locator('body').innerText()).slice(-650));throw e}
    finally{await p.close()}
  }
}finally{await browser?.close();await server.close()}
