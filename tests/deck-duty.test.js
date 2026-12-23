import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile,guestAction} from '../src/game/career.js';
import {deckAction,syncDeck,deckControl,advanceDeck,dispatch,distanceLeft,readyToDock} from '../src/game/deck-duty.js';
import {cityAction} from '../src/game/city-actions.js';
import {ports,riverX,ticketPort} from '../src/game/ferry.js';

function duty(kind,port,weather='clear'){
  let p=initialProfile(),now=0;
  let car={onFoot:{x:port.x,z:480},datStartedAt:4*3600000,datClock:0};
  function act(key){
    p=deckAction(p,key,car,now);
    syncDeck(car,p.driver_life.deck);
    return p;
  }
  function tick(n){
    for(let i=0;i<n;i++){
      now+=50;
      car.datClock+=.05;
      advanceDeck(car,.05,weather);
    }
  }
  function start(){
    act(kind);act('lower');
    assert.throws(()=>act('load:1'));
    tick(32);
    assert.throws(()=>act('load:7'));
    act('load:5');
    assert.throws(()=>act('cast'));
    act('raise');tick(32);
    act(dispatch(car));
  }
  function resume(){
    car=careerRun(JSON.parse(JSON.stringify(p))).car;
    car.datClock=0;
    car.datStartedAt=4*3600000;
  }
  return {act,tick,start,resume,get car(){return car},get b(){return car.skiff},get profile(){return p}};
}
for(const kind of ['ferry','cargo'])for(const port of ports)test(kind+' · '+port.label+' · tải nặng trong mưa và lượt cuối',()=>{
  const d=duty(kind,port,'rain');
  assert.equal(cityAction({ports},d.car).kind,'deck-duty');
  d.car.datStartedAt=12.5*3600000;
  d.start();
  const b=d.b;
  assert.equal(b.deck.last,true);
  assert.throws(()=>d.act('dock'));
  assert.throws(()=>guestAction(d.profile,'river','bus','id',d.car));
  for(let i=0;i<3;i++)deckControl(b,'up');
  let wave=0,minZ=480;
  for(let i=0;i<1500;i++){
    d.tick(1);
    wave=Math.max(wave,Math.abs(b.wave));
    minZ=Math.min(minZ,b.z);
    assert.ok(Math.abs(b.x-riverX)<=28);
    if(distanceLeft(b)<b.speed*b.speed/(2*b.brake)+1){
      deckControl(b,'stop');break;
    }
  }
  d.tick(65);
  assert.ok(wave>.065);
  assert.equal(minZ<440,kind==='cargo');
  assert.ok(readyToDock(b));
  d.act('dock');
  assert.throws(()=>d.act('unload'));
  d.act('lower');d.tick(32);
  assert.equal(d.act('unload').balance,20000);
  d.tick(32);
  assert.throws(()=>d.act('lower'));
  const p=d.act('finish');
  assert.equal(p.balance,kind==='cargo'?30000:27750);
  assert.equal(p.driver_life.deckStats[kind].trips,1);
  assert.equal(ticketPort(d.car.onFoot).side,-port.side);
  assert.throws(()=>d.act('finish'));
  d.car.datClock=0;
  assert.throws(()=>d.act(kind));
  d.car.datClock=960;
  d.act(kind);
});
test('Quá tốc độ, tải lại và bàn giao ca bỏ dở',()=>{
  const d=duty('cargo',ports[0]);
  d.start();
  d.resume();
  assert.equal(d.b.deck.mask,5);
  for(let i=0;i<3;i++)deckControl(d.b,'up');
  for(let i=0;i<900&&!d.b.warning;i++)d.tick(1);
  assert.ok(d.b.warning);
  assert.ok(!readyToDock(d.b));
  assert.throws(()=>d.act('finish'));
  assert.equal(d.act('abort').balance,20000);
  assert.equal(ticketPort(d.car.onFoot),ports[0]);
});
test('Khung giờ điều độ, ga lùi và dòng chảy khi lái tay',()=>{
  const d=duty('ferry',ports[0]);
  for(const h of [5.99,20,23]){
    d.car.datStartedAt=(h-7)*3600000;
    assert.throws(()=>d.act('ferry'));
  }
  d.car.datStartedAt=-3600000;
  d.start();
  deckControl(d.b,'left');deckControl(d.b,'up');d.tick(100);
  assert.ok(d.b.offset<0);
  const before=d.b.progress;
  deckControl(d.b,'stop');deckControl(d.b,'down');d.tick(100);
  assert.ok(d.b.progress<before);
});
test('Bàn giao giữa lượt về chỉ trả tiền lượt đã dỡ xong',()=>{
  const d=duty('ferry',ports[0]);
  d.start();
  deckControl(d.b,'up');
  for(let n=0;n<1400&&distanceLeft(d.b)>1.2;n++)d.tick(1);
  deckControl(d.b,'stop');d.tick(20);
  d.act('dock');d.act('lower');d.tick(32);d.act('unload');d.tick(32);
  assert.equal(d.profile.balance,20000);
  assert.equal(d.b.side,ports[1].side);
  d.act('lower');d.tick(32);d.act('load:2');d.act('raise');d.tick(32);
  d.act('cast');
  deckControl(d.b,'up');d.tick(100);
  const paid=d.act('abort');
  assert.equal(ticketPort(d.car.onFoot),ports[1]);
  assert.equal(paid.balance,27750);
  assert.deepEqual(paid.driver_life.deckStats.ferry,{trips:1,kg:9500,income:7750});
  assert.throws(()=>d.act('abort'));
});
