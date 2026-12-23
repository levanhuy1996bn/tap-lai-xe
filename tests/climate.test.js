import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calendar,climateAtTime,dayMs,hourMs,forecast,flightDensity,beneathCanopy,sheltered} from '../src/game/climate.js';
import {crown} from '../src/game/landscape.js';
const spring=Date.UTC(2026,2,1)-7*hourMs;
test('Vietnam calendar and crowns cycle from spring through winter back to spring',()=>{
  const days=Array.from({length:366},(_,i)=>calendar(spring+i*dayMs));
  assert.deepEqual(days.map(d=>d.season).filter((s,i)=>!i||s!==days[i-1].season),[0,1,2,3,0]);
  assert.equal(days[0].date,'2026-03-01');
  assert.equal(days.at(-1).date,'2027-03-01');
  assert.ok(crown(days[45].month,1).density>crown(days[300].month,1).density);
  assert.equal(crown(days[300].month,1,true).density,1);
});
test('forecasts agree with live time, intermittent showers, sunshine and snow melt repeat on reload',()=>{
  const kinds=new Set();
  let showers=0,clear=0,melt=0;
  for(let d=0;d<365;d++){
    const start=spring+d*dayMs;
    const row=forecast(start,'highlands',false)[0];
    const types=row.hours.join(' ');
    if(/rain (cloud |clear )+rain/.test(types))showers++;
    if(row.hours.every(k=>k==='clear'))clear++;
    for(let h=0;h<24;h++){
      const ms=start+h*hourMs,a=climateAtTime(ms,'highlands');
      kinds.add(a.kind);
      assert.equal(a.kind,row.hours[h]);
      const plain=climateAtTime(ms,'city');
      assert.notEqual(plain.kind,'snow');
      if(a.kind==='snow'){
        assert.equal(a.season,3);
        assert.equal(climateAtTime(ms,'city',true).kind,'snow');
      }
      if(a.cover>0&&a.cover<1&&a.kind!=='snow')melt++;
      if(a.cover||a.wet)assert.deepEqual(climateAtTime(JSON.parse(JSON.stringify(ms)),'highlands'),a);
    }
  }
  assert.equal(kinds.size,5);
  assert.ok(melt>0&&clear>0&&showers>0);
});
test('cabin, indoor areas, tunnels and high flight suppress precipitation',()=>{
  assert.ok(sheltered({}, {ride:{inside:true}}));
  assert.ok(sheltered({}, {interior:true}));
  assert.ok(sheltered({roads:{shade:1}},{}));
  assert.equal(sheltered({},{}),false);
  for(const passenger of [true,false]){
    assert.equal(flightDensity(0,passenger),1);
    assert.equal(flightDensity(passenger?202.5:44,passenger),.5);
    assert.equal(flightDensity(passenger?313:75,passenger),0);
  }
  for(const direction of [-1,1]){
    const site={angle:Math.PI/2,x:8,z:1,direction};
    assert.ok(beneathCanopy(site,8-direction*3.8,1));
    assert.ok(!beneathCanopy(site,8-direction*3.8,10));
    assert.ok(!beneathCanopy(site,8+direction*3.8,1));
  }
});
