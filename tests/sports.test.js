import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SPORTS_CARS,EXPLORATION_MODELS} from '../src/vehicles.js';
import {engineFrame,premiumEngine} from '../src/game/engine-sound.js';
import {initialProfile,market,guestAction} from '../src/game/career.js';
import {motorBank,levels} from '../src/strada/bank.js';
import {PowerUnit} from '../src/strada/sonic-power.js';
import {decodeCar} from '../src/strada/model.js';

test('sports bodies align with both axles and can be purchased only at the quoted price',()=>{
  for(const v of SPORTS_CARS){
    const bytes=readFileSync('public/strada/'+v.sports+'.car');
    const car=decodeCar(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
    assert.ok(Math.abs(car.rear-car.front-v.wheelbase)<.0001);
    assert.ok(Math.abs(car.offset-v.tireOffset)<.0001);
    for(const g of [car.body,car.wheel]){
      g.computeBoundingBox();
      assert.ok(Number.isFinite(g.boundingBox.min.x)&&g.index.count>3000);
      g.dispose();
    }
    const p={...initialProfile(),xp:6000};
    const amount=market(p).prices[v.id];
    assert.ok(amount>market(p).prices['bmw-330i']*2);
    assert.throws(()=>guestAction({...p,balance:amount-1},'buy',v.id));
    const bought=guestAction({...p,balance:amount},'buy',v.id);
    assert.equal(bought.balance,0);
    assert.equal(guestAction(bought,'sell',v.id).balance,amount*.6);
  }
});

test('only five premium engines use a single bank, stable stereo output and clean restart',()=>{
  const vehicles=EXPLORATION_MODELS.filter(premiumEngine);
  assert.equal(vehicles.length,5);
  for(const vehicle of vehicles){
    const car={vehicle,speed:14,gear:'D',engineOn:true,driveGear:2};
    const {profile,rpm}=engineFrame(car,{throttle:true});
    assert.ok(!premiumEngine({...vehicle,serviceBus:true}));
    for(const rate of [44100,48000]){
      const bank=motorBank(rate,profile);
      assert.equal(bank.cars.length,1);
      assert.equal(bank.cars[0].spacing.length,[6,10,6,4,4][profile]);
      const unit=new PowerUnit(rate,bank);
      const x=new Float32Array(103),d=new Float32Array(103),l=new Float32Array(128),r=l.slice();
      x[10]=x[19]=1;x[82]=2;
      let peak=0;
      for(let k=0;k<145;k++){
        x[0]=k<20?850:rpm;
        x[1]=x[2]=+(k>=20&&k<95);
        x[9]=+(k>=82&&k<87);
        x[3]=.3;
        if(k===125)unit.quiet();
        unit.process(l,r,x,d);
        for(let i=0;i<128;i++)peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      }
      assert.ok(peak>.02&&peak*levels[profile]<1,vehicle.id+' '+peak);
    }
  }
});

import {carFile,resourcePool} from '../src/strada/assets.js';

test('light bodies keep wheel alignment with under 10% of the triangles',()=>{
  for(const v of SPORTS_CARS){
    const [full,lite]=[false,true].map(low=>{
      const bytes=readFileSync('public/strada/'+carFile(v.sports,low));
      return decodeCar(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
    });
    for(const key of ['offset','front','rear'])assert.equal(full[key],lite[key]);
    const count=m=>m.body.index.count+4*m.wheel.index.count;
    assert.ok(count(lite)<count(full)*.1);
    for(const m of [full,lite]){m.body.dispose();m.wheel.dispose()}
  }
});

test('pool shares resources and releases after the last viewer leaves',async()=>{
  let disposed=0;
  const take=resourcePool(async(key,signal)=>({signal,dispose(){disposed++}}));
  const a=take('rock'),b=take('rock');
  a.release();b.release();
  const c=take('rock');
  assert.equal(c.promise,a.promise);
  const item=await c.promise;
  assert.ok(!item.signal.aborted);
  c.release();
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(item.signal.aborted);
  assert.equal(disposed,1);
});

test('sports seats and rear cameras follow each body rather than the donor sedan',()=>{
  for(const v of SPORTS_CARS){
    const [x,y,z]=v.eye;
    assert.ok(x<0&&x>-v.body.halfWidth);
    assert.ok(z>-v.wheelbase&&z<0);
    assert.ok(v.cabinView.eye[2]>z&&v.cabinView.target[2]<z);
    assert.ok(v.mirror.z<z&&v.mirror.height<y);
    assert.ok(v.mirror.rearZ>v.body.rear);
  }
});
