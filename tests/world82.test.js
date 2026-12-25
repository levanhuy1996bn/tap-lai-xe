import test from 'node:test';
import assert from 'node:assert/strict';
import {offers82,timetable} from '../src/game/world82.js';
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
