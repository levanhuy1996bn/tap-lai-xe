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

test('139 · Hồ sơ mới, tiền công, mua xe, đi Hải Minh và về phòng trọ',()=>{
  let p=readGuest({getItem:()=>null});
  const reload=()=>{p=readGuest({getItem:()=>JSON.stringify(p)})};
  const stopped={x:0,z:0,yaw:0,speed:0,damage:0};
  for(let i=0;i<60&&p.balance<20100000;i++){
    const id='job-'+i;
    p=guestAction(p,'accept','paper',id);
    p=guestAction(p,'pickup',null,id,stopped,stopped);
    if(!i)reload();
    p=guestAction(p,'deliver',null,id,stopped,stopped);
    assert.throws(()=>guestAction(p,'deliver',null,id,stopped,stopped));
    if(p.vehicle==='dat-city-bike'&&p.balance>=300000)p=guestAction(p,'buy','dat-road-bike');
  }
  p=guestAction(p,'buy','manual');
  reload();
  const before=p.balance,owned=p.owned;
  let run=careerRun(p);
  Object.assign(run.car,{x:396,z:-113,yaw:0,speed:0,onFoot:{x:394,z:-113}});
  const parked=parkingKey(run.car);
  let now=Date.now();
  function action(op,key){
    p=tripAction(p,'trip_'+op,key,'trip-'+p.revision,run.car,now);
  }
  function resume(){
    reload();run=careerRun(p);
    assert.equal(parkingKey(run.car),parked);
  }
  for(const [from,to] of [[0,3],[3,0]]){
    action('book',from+':'+to+':2:1');
    action('board',parked);
    resume();
    const ticket=p.driver_life.ticket;
    assert.equal(ticket.bags,1);
    if(!from){
      now=ticket.departs+11000;
      action('mid',ticket.id);resume();
      action('resume',ticket.id);
    }
    now=p.driver_life.ticket.until;
    action('arrive',ticket.id);resume();
    assert.equal(p.driver_life.arrival,to);
  }
  action('collect','return');
  reload();
  assert.equal(p.balance,before-12000);
  assert.equal(p.vehicle,'manual');
  assert.deepEqual(p.owned,owned);
  assert.equal(p.driver_life.parking,undefined);
  assert.equal(p.driver_life.ticket,undefined);
  const {route,car}=run;
  for(const [key,axis,target,dir] of [['brake','z',-108.35,1],['left','x',386.95,-1],['throttle','z',-111.6,-1]]){
    for(let i=0;i<900&&dir*(car.onFoot[axis]-target)<0;i++)walk(route,car,{[key]:true},1/60);
  }
  assert.equal(atHome(route,car.onFoot)?.key,'room');
});
