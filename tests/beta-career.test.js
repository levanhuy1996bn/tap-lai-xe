import {pickupAndStop} from './job-pickup.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyProfile} from './legacy-profile.js';
import {jobs,market,initialProfile,canDrive,guestAction,offer,careerBike,handoffBay,recipient,careerRun,levelInfo,levelReward} from '../src/game/career.js';
import {inHomeBay} from '../src/game/homes.js';

test('every eligible vehicle and job pays exactly once across both economies',()=>{
  const seen=new Set();
  for(const base of [initialProfile(),legacyProfile()]){
    for(const {id} of market(base).fleet){
      const p={...base,xp:4000,vehicle:id,owned:[...new Set([...base.owned,id])]};
      for(const [key,job] of Object.entries(jobs)){
        if(!canDrive(p,key))continue;
        const q=guestAction(p,'accept',key,'job');
        const trip=offer(q,key);
        const stop={x:0,z:0,speed:0,angle:0,width:8.6,side:1,damage:0,energy:98};
        let loaded=pickupAndStop(q,key,'job',stop);
        if(job.sites){
          if(key==='airpickup')loaded.active.flightAt=Date.now()-1;
          assert.throws(()=>guestAction(loaded,'deliver',key,'job',stop,stop),/Incomplete/);
          for(const [i,pt] of job.sites.entries())
            loaded=guestAction(loaded,'work_site',String(i),'site'+i,{...pt,speed:0,handbrake:true});
        }
        const walk=job.handoff&&!careerBike(p);
        const goal=walk?handoffBay(stop):stop;
        const car=walk?{...goal,onFoot:recipient(goal)}:goal;
        const paid=guestAction(loaded,'deliver',key,'job',car,goal);
        assert.equal(paid.active,null);
        assert.equal(paid.xp,p.xp+job.xp+15);
        const bonus=(levelInfo(paid.xp).level-levelInfo(p.xp).level)*levelReward;
        assert.equal(paid.balance-p.balance,trip.reward+bonus+({vip:75000,container:85000,mechanic:55000,assist:55000,bus:45000}[key]??0)+(key==='express'?30000:key==='taxi'?15000+q.active.rush+q.active.demand:0),id+' '+key);
        assert.throws(()=>guestAction(paid,'deliver',key,'job',car,goal));
        seen.add(key);
      }
    }
  }
  assert.deepEqual(seen,new Set(Object.keys(jobs)));
});

test('coach can spawn and park at either home without extending the server tolerance',()=>{
  for(const home of ['tile','garden']){
    const p={...initialProfile(),vehicle:'coach',owned:['dat-city-bike','coach'],home,homes:[home]};
    const {car}=careerRun(p);
    assert.ok(inHomeBay(car,home));
    assert.equal(guestAction(p,'homepark',home,'id',car).home,home);
    assert.ok(!inHomeBay({...car,z:car.z+1},home));
  }
});
