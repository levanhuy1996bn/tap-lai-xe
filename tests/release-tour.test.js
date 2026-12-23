import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile,readGuest,guestAction} from '../src/game/career.js';
import {nearStop,tripAction,parkingKey} from '../src/game/city-trips.js';
import {walkCoast,atCoastSite} from '../src/game/hai-minh.js';
import {walk} from '../src/game/on-foot.js';
import {atHome} from '../src/game/walk-home.js';

test('72.4 · chưa có xe → khách sạn → nhà sách → phòng trọ',()=>{
  let p={...initialProfile(),owned:[],vehicle:null};
  let run,now=Date.now();
  function reload(){
    p=readGuest({getItem:()=>JSON.stringify(p)});
    run=careerRun(p);
  }
  function trip(action,key){
    p=tripAction(p,'trip_'+action,key,'id-'+p.revision,run.car,now);
  }
  function ride(from,to){
    const coast=from===3;
    assert.equal(nearStop(run.car.onFoot,coast),from);
    trip('book',[from,to,1,0].join(':'));
    trip('board',parkingKey(run.car));
    reload();
    const t=p.driver_life.ticket;
    assert.equal(t.status,'aboard');
    if(!coast){
      now=t.departs+11000;
      trip('mid',t.id);
      reload();
      assert.equal(p.driver_life.ticket.status,'resting');
      trip('resume',t.id);
    }
    now=p.driver_life.ticket.until;
    trip('arrive',t.id);
    reload();
    assert.equal(p.driver_life.arrival,to);
  }
  function coast(x,id){
    const person=run.car.onFoot;
    for(let i=0;i<200&&Math.abs(person.x-x)>.1;i++)walkCoast(person,Math.sign(x-person.x),0,1/30);
    assert.equal(atCoastSite(person)?.id,id);
  }
  reload();
  assert.ok(run.car.pedestrian);
  ride(0,3);
  assert.equal(p.balance,8000);
  coast(-16,'room');trip('coast','room');reload();
  assert.equal(p.balance,4000);
  assert.equal(p.driver_life.visit.room,true);
  coast(16,'gift');
  p=guestAction(p,'mall','buy:bay','buy',run.car);
  assert.equal(p.balance,2500);
  p=guestAction(p,'mall','refund:bay','refund',run.car);
  assert.equal(p.balance,4000);
  coast(0,'terminal');
  ride(3,0);
  trip('collect','return');
  assert.equal(p.balance,4000);
  assert.equal(p.vehicle,null);assert.deepEqual(p.owned,[]);
  for(const field of ['ticket','visit','parking','arrival'])assert.equal(p.driver_life[field],undefined);
  const {route,car}=run;
  function move(key,axis,target,dir){
    for(let i=0;i<900&&dir*(car.onFoot[axis]-target)<0;i++)walk(route,car,{[key]:true},1/60);
    assert.ok(Math.abs(car.onFoot[axis]-target)<.1,key+' '+car.onFoot[axis]);
  }
  move('brake','z',-108.35,1);
  move('left','x',386.95,-1);
  move('throttle','z',-111.6,-1);
  assert.equal(atHome(route,car.onFoot)?.key,'room');
});
