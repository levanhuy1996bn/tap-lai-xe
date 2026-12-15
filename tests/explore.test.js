import test from 'node:test';
import assert from 'node:assert/strict';
import { navigate, roadGraph } from '../src/game/navigation.js';
import { readWorld, saveWorld } from '../src/game/world-save.js';
import { advanceDat, generateDatExploration, newDatRun, resumeExploration } from '../src/dat.js';
import { DEFAULT_VEHICLE } from '../src/vehicles.js';

test('GPS splits crossings and does not shortcut parallel roads or mutate the graph', () => {
  const road = (...pairs) => ({points:pairs.map(([x,z]) => ({x,z}))});
  const graph = roadGraph({main:road([0,0],[100,0]),sideRoads:[
    road([30,-40],[30,40]),road([20,35],[60,35]),road([0,60],[100,60])
  ]});
  const from = {x:10,z:0}, to = {x:50,z:35};
  assert.equal(navigate(graph, from, to).metres,75);
  assert.equal(navigate(graph, to, from).metres,75);
  assert.equal(navigate(graph, from, {x:25,z:0}).metres,15);
  assert.equal(navigate(graph, from, {x:50,z:60}),null);
  assert.equal(navigate(graph, from, {x:500,z:60}),null);
});

test('guest restores a streamed window with no DAT history', () => {
  let json;
  const storage = {getItem:()=>json,setItem:(_,value)=>{json=value;}};
  const run = newDatRun(generateDatExploration('lotus',['city','highlands']), DEFAULT_VEHICLE);
  const end = run.route.main.points.at(-1);
  run.car.x = end.x-45;
  run.car.z = end.z;
  advanceDat(run,{},1/120);
  assert.ok(run.route.firstSector > 0);
  assert.ok(saveWorld(run,'rain',storage));
  const data = readWorld(storage);
  assert.equal(data.weather,'rain');
  assert.ok(json.length < 500);
  assert.ok(!('elapsed' in data));
  const resumed = resumeExploration(data, DEFAULT_VEHICLE);
  assert.deepEqual(resumed.route.main.points,run.route.main.points);
  assert.equal(resumed.car.x,run.car.x);
  assert.equal(resumed.car.yaw,run.car.yaw);
  assert.equal(resumed.distanceDriven,0);
  const gps = navigate(roadGraph(resumed.route),resumed.route.main.points[0],end);
  assert.ok(gps.metres > 100);
  json = JSON.stringify({...data,generatorVersion:999});
  assert.equal(readWorld(storage),null);
  json = '{';
  assert.equal(readWorld(storage),null);
  assert.equal(saveWorld(run,'rain',{setItem(){throw Error();}}),false);
});

test('map cues use the X/Z driving plane and ignore small bends',async()=>{
  const {nextTurn}=await import('../src/game/navigation.js');
  const start=[{x:0,z:0},{x:20,z:0}];
  assert.deepEqual(nextTurn([...start,{x:20,z:30}]),{side:'phải',metres:20});
  assert.deepEqual(nextTurn([...start,{x:20,z:-30}]),{side:'trái',metres:20});
  assert.equal(nextTurn([...start,{x:30,z:1}]),null);
});
