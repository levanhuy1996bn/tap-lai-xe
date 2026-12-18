import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyProfile} from './legacy-profile.js';
import {guestAction,offer,careerRun} from '../src/game/career.js';
import {crops} from '../src/game/agriculture.js';
import {freightLoad} from '../src/game/traffic-records.js';
import {roadGraph,navigate} from '../src/game/navigation.js';

const profile={...legacyProfile(),xp:4000,vehicle:'truck-c1',owned:['truck-c1']};
test('Đồng Nam · giá chốt theo lô, đổi nguồn cung khi kết ca và giới hạn giá',()=>{
  let p=profile;
  const stop={x:0,z:0,speed:0,handbrake:true,damage:0,energy:99};
  for(const [i,kind] of ['rice','rice','rice','rice','citrus'].entries()){
    const id=String(i),[field,market]=crops[kind].sites;
    p=guestAction(p,'accept',kind,id);
    const price=i===4?500000:460000-20000*Math.min(i,3);
    assert.equal(p.active.price,price);
    assert.equal(offer({...p,supply:-3},kind).reward,price+42500);
    p=guestAction(p,'pickup',null,id,stop,stop);
    assert.equal(freightLoad(p.active),null);
    assert.throws(()=>guestAction(p,'work_site','0',id,{...stop,...market}));
    p=guestAction(p,'work_site','0',id,{...stop,...field});
    assert.equal(freightLoad(p.active).kg,i===4?1600:2200);
    p=guestAction(p,'work_site','1',id,{...stop,...market});
    assert.equal(freightLoad(p.active),null);
    assert.equal(guestAction(p,'cancel',null,id).supply??0,Math.min(3,i));
    p=guestAction(p,'deliver',null,id,stop,stop);
    assert.equal(p.supply,i===4?2:Math.min(3,i+1));
  }
});
test('Đồng Nam · GPS qua nông trại và chợ đúng cự ly',()=>{
  const {route,pickup,drop}=careerRun(guestAction(profile,'accept','rice','gps'));
  const graph=roadGraph(route);
  assert.equal(route.farms.length,3);
  for(const job of Object.values(crops)){
    const stops=[pickup,...job.sites,drop];
    const metres=stops.slice(1).reduce((d,to,i)=>d+navigate(graph,stops[i],to).metres,0);
    assert.equal(Math.round(metres),job.metres);
  }
});
