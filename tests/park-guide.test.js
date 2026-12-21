import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration} from '../src/dat.js';
import {parkPlaces,parkPaths,parkDestination,zones} from '../src/game/park-guide.js';
import {ticketStation} from '../src/game/winter-tickets.js';
import {waterAt} from '../src/game/aqua.js';
import {navigate,roadGraph} from '../src/game/navigation.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';

test('Hồ Sen · GPS đến đúng 27 quầy, đi bộ tránh hồ nước và công trình',()=>{
  const world=generateDatExploration('ho-sen',['city']),roads=roadGraph(world);
  const obstacles=[...world.objects,...world.branchRails].filter(o=>o.footprint&&o.x< -495&&o.x> -650&&o.z>240&&o.z<860);
  assert.equal(new Set(parkPlaces.map(p=>p.id)).size,27);
  assert.equal(new Set(parkPlaces.map(p=>p.zone)).size,zones.length);
  for(const goal of parkPlaces){
    const gate=parkDestination(goal);
    assert.ok(navigate(roads,{x:-415,z:320},gate),goal.name);
    assert.equal(ticketStation(goal)?.id,goal.id);
    const route=parkPaths(world,goal);
    for(const start of parkPlaces)assert.ok(route(start),start.name+' → '+goal.name);
    const path=route(gate);
    assert.equal(path.points.at(-1),goal);
    for(let j=1;j<path.points.length;j++){
      const a=path.points[j-1],b=path.points[j];
      const steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*4);
      for(let k=0;k<=steps;k++){
        const x=a.x+(b.x-a.x)*k/steps,z=a.z+(b.z-a.z)*k/steps;
        const body=rectangleFootprint(x,z,0,.56,.56);
        const hit=obstacles.find(o=>overlapsFootprint(o.footprint,body));
        assert.ok(!hit&&!waterAt(x,z,0),goal.name+' '+x+','+z+' '+(hit?.name??'water'));
      }
    }
    assert.ok(route(goal).arrived);
  }
});
