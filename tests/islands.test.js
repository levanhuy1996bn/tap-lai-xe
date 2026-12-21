import test from 'node:test';
import assert from 'node:assert/strict';
import {islands,ports,yachtPose,crossing,islandWalk,surf} from '../src/game/islands.js';
import {dispatch,loopSeconds,stops,cabinPose} from '../src/game/sky-loop.js';
import {stepRide} from '../src/game/winter.js';
import {ticketAction,stepAdmission,buyTicket,checkParkVisit,worldStation} from '../src/game/winter-tickets.js';

for(const [i,a] of islands.entries()){
  test(a.name+' · xuống ga, bơi, mua vé đúng quầy, lên tàu và về bằng cabin',async()=>{
    const origin={x:-554,z:302,yaw:0,facing:0};
    const p={ride:{id:'cable',start:0,origin}};
    const stop=stops[i+1];
    const car={onFoot:p,parkPass:true,datClock:stop.age-12};
    ticketAction(car);
    assert.equal(p.ride.stop,stop);
    car.datClock=stop.age;
    const dock=cabinPose(car.datClock);
    assert.ok(Math.hypot(dock.x-a.x,dock.z-a.z)<.01&&dock.door===1);
    stepRide(car,{},.05);
    checkParkVisit(car);
    assert.ok(car.parkPass&&car.voyage&&!p.ride);
    assert.equal(p.x,a.x-5);
    assert.ok(islandWalk(a,a.x+36,a.z));
    assert.equal(surf(a.x+36,a.z,12).depth,1);
    assert.equal(surf(a.x-39,a.z,12),undefined);
    Object.assign(p,worldStation(ports[i],-5,-8.5));
    const phone={profile:{balance:80000,revision:1},act(action,id){
      assert.equal(action,'winter_ticket');
      assert.equal(id,ports[i].id);
      return this.profile=buyTicket(this.profile,id,p);
    }};
    const advance=stage=>{
      for(let n=0;n<800&&p.admission&&p.admission.stage!==stage;n++){
        car.datClock+=.05;
        stepAdmission(car,.05);
      }
    };
    ticketAction(car,phone);
    advance('counter');
    assert.equal(p.admission.stage,'counter');
    ticketAction(car,phone,true);
    await Promise.resolve();
    advance();
    assert.equal(phone.profile.balance,50000);
    assert.equal(p.ride.id,'yacht');
    const start=p.ride.start;
    for(let j=0;j<=crossing*10;j++){
      car.datClock=start+j/10;
      stepRide(car,{},.1);
      const pose=yachtPose(i,j/10);
      assert.ok(Math.hypot(p.x-pose.x,p.z-pose.z)<=4.001);
      for(const island of islands)assert.ok(Math.hypot(pose.x-island.x,pose.z-island.z)>40);
    }
    const dest=islands[(i+1)%3];
    assert.equal(p.x,dest.x-40);
    assert.equal(p.z,dest.z);
    p.x=dest.x-5;
    assert.ok(ticketAction(car));
    assert.equal(p.ride.start%dispatch,0);
    car.datClock=p.ride.start+loopSeconds;
    stepRide(car,{},.05);
    assert.equal(p.x,origin.x);
    assert.equal(p.z,origin.z);
    assert.ok(!car.voyage&&!p.ride);
  });
}
