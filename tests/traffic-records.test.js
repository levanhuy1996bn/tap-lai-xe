import test from 'node:test';
import assert from 'node:assert/strict';
import {roadEvent,roadAction,trafficWarning} from '../src/game/road-care.js';
import {licencePoints,freightLoad,findPicture,confirmReport,captureTrafficFrame} from '../src/game/traffic-records.js';
import {scopeAccount} from '../src/game/cloud.js';

test('points track open fines including duplicates and recover on payment',()=>{
  const p={vehicle:'vf3',balance:90000,road:{due:['red','red','speed','park']}};
  assert.equal(licencePoints(p.road.due),1);
  const paid=roadAction(p,'fine','red');
  assert.equal(licencePoints(paid.road.due),5);
  assert.equal(licencePoints(['red','red','wrong','park']),0);
  assert.equal(licencePoints(),12);
});
test('load follows outstanding stops, only after pickup',()=>{
  const trip={kind:'farm',next:{kind:'material'}};
  assert.equal(freightLoad(trip),null);
  assert.deepEqual(freightLoad({...trip,status:'picked_up'}),{kg:2760,limit:60});
  assert.deepEqual(freightLoad({kind:'container',status:'picked_up'}),{kg:3200,limit:50});
  assert.deepEqual(freightLoad({kind:'food',status:'picked_up',next:{kind:'parcel',next:{kind:'express'}}}),{kg:37,limit:null});
});
test('report image follows acknowledged offence across crash events and stays account scoped',t=>{
  const store=new Map();
  t.after(()=>{scopeAccount(null);delete globalThis.sessionStorage;delete globalThis.document});
  globalThis.sessionStorage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)};
  globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}}),toDataURL:()=>'data:image/jpeg;base64,abc'})};
  const car={reports:['front'],speed:20,roadLimit:50,x:20,z:15,datClock:1};
  roadEvent(car,'speed');
  roadEvent(car,'speed');
  assert.match(trafficWarning(car),/Phạt nguội/);
  captureTrafficFrame(car,{width:800,height:600});
  const ticket={key:'speed',vehicle:'vf3',at:1,paid:false};
  confirmReport(car,'front',{});
  assert.equal(findPicture(ticket),undefined);
  confirmReport(car,'speed',{tickets:[ticket]});
  assert.deepEqual(car.reports,[]);
  assert.equal(findPicture(ticket).speed,72);
  assert.ok(findPicture(ticket).image);
  scopeAccount('other');
  assert.equal(findPicture(ticket),undefined);
});
test('a second offence does not restart a patrol stop',()=>{
  const car={reports:[],speed:20,roadLimit:50,x:20,z:15,datClock:1,datTraffic:[{patrol:true,visible:true,x:22,z:16}]};
  roadEvent(car,'speed');
  car.datClock=6;
  roadEvent(car,'wrong');
  assert.equal(car.police.started,1);
  assert.match(trafficWarning(car),/23 s/);
  assert.equal(car.evidence[0].method,'Tuần tra');
});
