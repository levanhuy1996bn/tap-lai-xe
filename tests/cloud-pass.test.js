import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration,newDatRun,resumeExploration,advanceDat} from '../src/dat.js';
import {datPoint} from '../src/dat-geometry.js';
import {DAT_EXPLORATION_VEHICLES,DEFAULT_VEHICLE} from '../src/vehicles.js';
import {passSeed,passEdge} from '../src/game/cloud-pass.js';
import {navigate,roadGraph} from '../src/game/navigation.js';

const route=generateDatExploration(passSeed,['plains']);
const {summit,sites,roads,width}=route.pass;

test('Đèo Mây connects all GPS stops to the north access and bypasses the airport',()=>{
  const graph=roadGraph(route);
  const gate=route.sideRoads.find(b=>b.worldId==='access/1/-2').points.at(-1);
  for(const site of sites)assert.ok(navigate(graph,gate,site.stop)?.metres>0,site.label);
  for(const road of roads)for(let at=0;at<road.length;at+=5){
    const p=datPoint(road,at);
    assert.ok(route.pavement(p));
    assert.ok(p.x<995||p.x>1235||p.z< -915||p.z> -700);
    const stream=route.pass.water(p.x,p.z);
    if(stream&&stream.distance<5)assert.equal(road.scenic,'north');
  }
});

test('Đèo Mây road is continuous in both directions and keeps three passing bays plus the lookout',()=>{
  let last=0,max=0,bays=0,wide=false;
  for(let at=0;at<summit.length;at++){
    const p=datPoint(summit,at),y=route.heightAt(p.x,p.z);
    if(at)assert.ok(Math.abs(y-last)<.15,'grade at '+at);
    assert.ok(!passEdge(route.pass,p));
    assert.ok(route.pavement(p,{surface:'trail'}));
    if(width(at)>3.4&&!wide)bays++;
    wide=width(at)>3.4;
    last=y;max=Math.max(max,y);
  }
  assert.equal(bays,4);
  assert.ok(max>105&&last<4);
  assert.ok(passEdge(route.pass,datPoint(summit,1440,-2.25)));
});

test('Đèo Mây survives physics and save recovery without a procedural street grid',()=>{
  const run=newDatRun(route,DEFAULT_VEHICLE);
  advanceDat(run,{},1/120);
  assert.equal(run.surface,'trail');
  const {x,z,yaw}=run.car;
  const saved=resumeExploration({seed:passSeed,regions:['plains'],x,z,yaw},DEFAULT_VEHICLE);
  assert.equal(saved.route.frontier,undefined);
  assert.equal(saved.route.heightAt(x,z),route.heightAt(x,z));
  assert.ok(!generateDatExploration('ordinary',['plains']).pass);
});

test('Long vehicles begin on the paved approach before the bridge',()=>{
  for(const id of ['truck-c1','volvo-fh-container']){
    const {car}=newDatRun(route,DAT_EXPLORATION_VEHICLES.find(v=>v.id===id));
    assert.ok(route.pavement(car,{surface:'paved'}));
    assert.ok(car.z>sites[0].z);
  }
});

import {shipments,loadShipment,shipmentStop,exchangeShipment,advancePassCars} from '../src/game/highland.js';
import {scenery,passVehicle} from '../src/highland-scenery.js';
import {saveWorld,readWorld} from '../src/game/world-save.js';

test('Highland stops, gravel shoulder and slide match the visible road',()=>{
  assert.equal(sites.length,13);
  assert.ok(route.pavement(datPoint(summit,summit.length/2,-6)));
  assert.ok(passEdge(route.pass,datPoint(summit,1472,2)));
  assert.ok(!passEdge(route.pass,datPoint(summit,1472,1)));
  for(const low of [true,false])for(const i of [0,2,5,6,7,8,10]){
    const g=scenery(route,i,low);
    assert.ok(g.attributes.position.count>0&&g.attributes.position.count/3<24000);
    for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
    g.dispose();
  }
});
test('Downhill traffic stops, leaves room in a bay and respects disabled traffic',()=>{
  const {car}=newDatRun(route,DEFAULT_VEHICLE);
  const bot=car.blockCars[2];
  assert.equal(passVehicle(bot.vehicle),passVehicle(bot.vehicle));
  Object.assign(car,datPoint(summit,bot.at-10));
  advancePassCars(route.pass,car,.1);
  assert.ok(bot.braking&&bot.visible&&bot.footprint);
  bot.at=summit.length/2;
  Object.assign(car,datPoint(summit,bot.at-7,2.1));
  advancePassCars(route.pass,car,.1);
  assert.ok(!bot.braking&&bot.speed>0&&route.pass.near(bot.x,bot.z).distance>2);
  car.trafficQuality='off';
  advancePassCars(route.pass,car,.1);
  assert.ok(!bot.visible&&!bot.footprint);
});
test('Local highland freight requires stopping, survives reload and settles only once',()=>{
  for(const id of shipments.keys()){
    const run=newDatRun(route,DEFAULT_VEHICLE),{car}=run;
    loadShipment(car,id);
    assert.ok(!exchangeShipment(route.pass,car));
    Object.assign(car,shipmentStop(route.pass,car).stop,{speed:3});
    assert.ok(!exchangeShipment(route.pass,car));
    car.speed=0;
    assert.ok(exchangeShipment(route.pass,car));
    let json;
    const storage={setItem:(_,v)=>json=v,getItem:()=>json};
    assert.ok(saveWorld(run,'clear',storage));
    const restored=resumeExploration(readWorld(storage),DEFAULT_VEHICLE).car;
    assert.equal(restored.freight.kg,shipments[id].kg);
    Object.assign(restored,shipmentStop(route.pass,restored).stop);
    assert.ok(exchangeShipment(route.pass,restored));
    assert.equal(restored.shipment.stars,3);
    assert.equal(restored.freight,null);
    assert.ok(!exchangeShipment(route.pass,restored));
  }
});

import {nearestFuel,emergencyRefill} from '../src/game/fuel-route.js';
import {atPump,pumpPosition} from '../src/game/fuel.js';

test('Đèo Mây has reachable fuel exits and roadside assistance',()=>{
  const graph=roadGraph(route),{car}=newDatRun(route,DEFAULT_VEHICLE);
  for(const site of route.pass.stations){
    assert.ok(route.places.includes(site));
    assert.equal(site.obstacles.length,3);
    assert.ok(atPump(site,pumpPosition(site,-4,.65)));
    assert.equal(nearestFuel(route,graph,{...car,...site.stop}).site,site);
  }
  const exits=new Set();
  for(let at=0;at<summit.length;at+=120){
    Object.assign(car,datPoint(summit,at),{energy:0,speed:0});
    const plan=nearestFuel(route,graph,car);
    exits.add(plan.site.id);
    assert.ok(!plan.enough&&plan.metres<1800&&plan.required>0);
    assert.ok(emergencyRefill(car)&&car.energy>plan.required);
    assert.equal(emergencyRefill(car),false);
  }
  assert.equal(exits.size,2);
  assert.equal(emergencyRefill({...car,energy:0,speed:-2}),false);
  assert.equal(emergencyRefill({...car,energy:0,damage:100}),false);
});

import {climateAt} from '../src/game/regional-light.js';
test('elevated summit keeps highland weather across frontier tiles',()=>{
  let samples=0;
  for(let at=0;at<summit.length;at+=50){
    const point=datPoint(summit,at);
    if(route.heightAt(point.x,point.z)<50)continue;
    assert.equal(climateAt(route,point),'highlands');
    samples++;
  }
  assert.ok(samples>10);
});
