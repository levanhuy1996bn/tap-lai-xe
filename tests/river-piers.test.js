import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {riverX,dockZ,inlet,offDeck,ticketPort} from '../src/game/ferry.js';
import {clearForPlayer,walk} from '../src/game/on-foot.js';
import {cityAction} from '../src/game/city-actions.js';
import {navigate,roadGraph} from '../src/game/navigation.js';
import {landings,pierZ,riverSample,waterY,shipLimits,departures,lowBridge} from '../src/game/river-piers.js';

const {route,car}=careerRun(initialProfile());
const graph=roadGraph(route);
for(const l of landings)test(l.label+' · GPS, đi xuống và lên, không đi xuyên lan can',()=>{
  assert.ok(route.pavement(l.stop));
  assert.ok(navigate(graph,{x:0,z:0},l.stop)?.metres>0);
  const point=(d,dz=0)=>({x:riverX+d*l.side,z:pierZ+dz});
  const p=car.onFoot={...point(55),yaw:l.side*Math.PI/2};
  for(let d=55;d>=30.5;d-=.25)for(const z of [-.65,0,.65])assert.ok(clearForPlayer(route,car,point(d,z)));
  for(let i=0;i<340;i++)walk(route,car,{throttle:1},.05);
  assert.ok(Math.abs(p.x-riverX)>=30.4&&Math.abs(p.x-riverX)<31);
  assert.equal(cityAction(route,car).site,l);
  assert.equal(ticketPort(p),undefined);
  assert.equal(route.heightAt(p.x,p.z),-.3);
  assert.equal(route.heightAt(point(37).x,p.z),-.15);
  assert.equal(route.heightAt(point(40).x,p.z),0);
  assert.ok(!clearForPlayer(route,car,point(37,1.6)));
  assert.ok(!clearForPlayer(route,car,point(29)));
  assert.ok(!clearForPlayer(route,car,point(32,2.5)));
  assert.ok(offDeck(route,car,point(36)));
  assert.ok(!clearForPlayer(route,{...car,onFoot:{...p,bike:{}}},point(36)));
  for(let i=0;i<275;i++)walk(route,car,{brake:1},.05);
  assert.ok(Math.abs(p.x-riverX)>52);
});
test('Hai bảng giờ lệch 15 phút, hết chuyến sau giờ cuối',()=>{
  for(const [i,l] of landings.entries()){
    const first=360+i*15,last=1200+i*15;
    assert.deepEqual(departures(l,5),{first,last,next:first});
    assert.equal(departures(l,first/60).next,first);
    assert.equal(departures(l,first/60+.05).next,first+30);
    assert.equal(departures(l,last/60).next,last);
    assert.equal(departures(l,last/60+.05).next,null);
  }
});
test('Mặt cắt sông và giới hạn quét của tàu, phà, cầu thấp',()=>{
  for(let dx=-30;dx<=30;dx++){
    const x=riverX+dx,s=riverSample(x,pierZ);
    assert.equal(s.depth,waterY-route.terrainAt(x,pierZ));
    assert.ok(s.flowZ>0&&s.flowZ<=1.4);
    assert.equal(s.ferry,false);
  }
  assert.ok(riverSample(riverX,dockZ).ferry);
  for(let z=lowBridge.z;z<=411;z+=.25){
    assert.equal(riverSample(riverX,z).depth,waterY-route.terrainAt(riverX,z));
    assert.equal(offDeck(route,{}, {x:riverX,z}),z>inlet.deckEnd);
  }
  assert.ok(route.heightAt(riverX,lowBridge.z)>lowBridge.deckY);
  assert.equal(riverSample(riverX+10,lowBridge.z),null);
  assert.ok(shipLimits(0).max<dockZ-6.2);
  assert.ok(shipLimits(1).min>pierZ+6);
  assert.equal(riverSample(riverX+40,pierZ),null);
});
