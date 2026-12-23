import test from 'node:test';
import assert from 'node:assert/strict';
import {zoneDelay} from '../src/game/realtime-convoy.js';
import {offers82,timetable} from '../src/game/world82.js';
test('nearby people have priority across cells, far poses are throttled',()=>{
 const a={x:0,z:0,onFoot:{x:199,z:0}};
 assert.equal(zoneDelay(a,{x:600,z:0,foot:{x:201,z:0}}),0);
 assert.equal(zoneDelay(a,{x:370,z:0}),250);
 assert.equal(zoneDelay(a,{x:900,z:0}),1000);
});
test('world derives departures, NPC shifts and closing hours without a browser timer',()=>{
 const m=60000;
 assert.equal(timetable(4*m).clerk,'An');
 assert.equal(timetable(10*m).open,false);
 assert.equal(timetable(12*m).open,true);
 assert.equal(timetable(149000).boat,1);assert.equal(timetable(89000).truck,1);
});
test('market filters total lot price and region, keeping reserved lots reachable',()=>{
 const x={kind:'sale',price:200,stage:'open',zone:1};
 const held={...x,zone:2,held:true,stage:'held'};
 assert.deepEqual(offers82([x,{...x,zone:2},{...x,price:220},held],0,200,50),[held,x]);
});
