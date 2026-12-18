import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyProfile} from './legacy-profile.js';
import {guestAction,canDrive} from '../src/game/career.js';
import {construction} from '../src/game/construction.js';
import {freightLoad} from '../src/game/traffic-records.js';

test('Bến Cảng · chỉ ghi tiến độ sau kết ca, tối đa bốn mốc',()=>{
  let p={...legacyProfile(),xp:4000,vehicle:'truck-c1',owned:['truck-c1']};
  const stop={x:0,z:0,speed:0,handbrake:true,damage:0,energy:99};
  assert.equal(canDrive({...p,vehicle:'tipper'},'mixer'),false);
  for(let i=0;i<5;i++){
    const kind=i%2?'tipper':'mixer',id='work'+i;
    const [load,drop]=construction[kind].sites;
    p=guestAction(p,'accept',kind,id);
    p=guestAction(p,'pickup',null,id,stop,stop);
    assert.equal(freightLoad(p.active),null);
    assert.throws(()=>guestAction(p,'work_site','0',id,{...stop,...load,handbrake:false}));
    p=guestAction(p,'work_site','0',id,{...stop,...load});
    assert.equal(freightLoad(p.active).kg,i%2?3600:3000);
    p=guestAction(p,'work_site','1',id,{...stop,...drop});
    assert.equal(freightLoad(p.active),null);
    assert.equal(p.construction??0,i);
    assert.equal(guestAction(p,'cancel',null,id).construction??0,i);
    p=guestAction(p,'deliver',null,id,stop,stop);
    assert.equal(p.construction,Math.min(4,i+1));
  }
});
