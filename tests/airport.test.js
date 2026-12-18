import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun} from '../src/game/career.js';
import {arrivalAt,flight,airportJobs} from '../src/game/airport.js';
import {roadGraph,navigate} from '../src/game/navigation.js';
import {siteHint,workSite} from '../src/game/municipal.js';

test('TX246 · chờ hạ cánh và kéo phanh tay',()=>{
  const now=Date.now(),flightAt=arrivalAt(now);
  assert.ok(flightAt-now>=30000&&flightAt-now<150000);
  assert.ok(flight(flightAt-1000).y>0);
  assert.equal(flight(flightAt).y,0);
  const site=workSite({kind:'airpickup',status:'picked_up',completed:0,flightAt});
  const car={...site,speed:0,handbrake:true};
  assert.match(siteHint(car,site),/TX246/);
  assert.match(siteHint({...car,handbrake:false},site),/phanh tay/);
  assert.equal(siteHint(car,{...site,flightAt:now}),undefined);
});
test('Bắc Thành · GPS qua từng điểm khớp số mét trả công',()=>{
  const {route,pickup,drop}=careerRun({vehicle:'xforce',owned:['xforce'],xp:400,home:'room',homes:['room'],station:4,active:{start:4,end:2,kind:'airpickup',status:'accepted'}});
  assert.equal(route.airport.length,3);
  const graph=roadGraph(route);
  for(const job of Object.values(airportJobs)){
    const stops=[pickup,...job.sites,drop];
    const metres=stops.slice(1).reduce((sum,to,i)=>sum+navigate(graph,stops[i],to).metres,0);
    assert.equal(Math.round(metres),job.metres,job.title);
  }
});
