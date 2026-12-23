import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,careerRun,guestAction} from '../src/game/career.js';
import {villageAction,grade,seasonal,payout} from '../src/game/village.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';

function farm(profile=initialProfile()){
 let now=Date.UTC(2026,11,23),p=profile;
 const state=()=>p.driver_life.village;
 function act(...commands){
  for(const key of commands)p=villageAction(p,key,'farm-'+p.revision,now);
  return state();
 }
 return {act,state,profile:()=>p,wait:n=>now+=n,reload:()=>p=JSON.parse(JSON.stringify(p))};
}
const rows=['row:0:0','row:0:1','row:0:2','release:0:0'];
test('78 leased fields, prolonged rain, pests and absence cap survive reload',()=>{
 const {act,wait,state,reload,profile}=farm();
 act('land:1:0','divide:0:0','hire:0:0','row:0:0');
 for(const bad of ['row:0:0','row:1:1','sow:0:3','hire:0:1','divide:0:0'])assert.throws(()=>act(bad));
 act(...rows.slice(1),'sow:0:3','care:0:3','care:0:1','hire:0:1');
 assert.throws(()=>act('row:0:1'));reload();
 const f=state().fields[0];
 assert.equal(seasonal(2,3),true);assert.equal(f.seasonal,false);
 assert.deepEqual(grade(f,f.start+60000),{moisture:67,pest:false,kg:12});
 assert.deepEqual(grade(f,f.start+60000),grade(f,f.start+1e9));
 assert.equal(grade({...f,water:50,treated:false},f.start+1e9).kg,6);
 wait(604800000);act(...rows);
 assert.equal(state().lots[0].kg,12);assert.equal(state().fields.length,2);
 assert.equal(profile().balance,20000-1500-1100-800-150);
});
test('78 cold storage, ferry closure, cooperative shares, duplicate settlement',()=>{
 const {act,wait,state,profile}=farm();
 act('land:0:0','hire:0:0',...rows,'sow:0:2');wait(46000);
 act('hire:0:1',...rows,'sort:1:0','weigh:1:0','pack:1:0','cold:1:0','order:1:2','hire:0:2');
 assert.throws(()=>act('ship:1:0'));assert.throws(()=>act('sell:1:0'));
 wait(125000);assert.throws(()=>act('ship:1:1'));assert.equal(state().machine.fuel,3);
 const expected=payout(state().lots[0],2);
 act('ship:1:2');assert.equal(state().machine.fuel,2);
 assert.equal(state().receipt.net,expected.own-300);assert.equal(state().receipt.total,expected.total);
 assert.equal(state().lots.length,0);assert.throws(()=>act('ship:1:2'));
 assert.equal(profile().balance,20000+state().income-state().cost);
});
test('78 egg, milk and fish shifts, expired lot and transfer to Phase 66',()=>{
 const {act,wait,profile,state}=farm({...initialProfile(),driver_life:{work:{stock:{1:3}},household:{fund:42}}});
 for(let i=0;i<3;i++){
  act('open:'+i+':0','feed:'+i+':0','clean:'+i+':0');
  assert.throws(()=>act('gather:'+i+':0'));
 }
 wait(90000);for(let i=0;i<3;i++)act('gather:'+i+':0');
 for(const i of [1,2,3])for(const op of ['sort','weigh','pack'])act(op+':'+i+':0');
 act('stock:1:0','sell:2:0');assert.equal(profile().driver_life.work.stock[1],4);
 wait(120000);
 for(const op of ['sell','stock','cold','order'])assert.throws(()=>act(op+':3:0'));
 act('discard:3:0');assert.equal(state().lots.length,0);
 assert.equal(profile().driver_life.household.fund,42);
});
test('78 guest capacity, harvest window and interrupted boat',()=>{
 const {act,wait,state}=farm();
 assert.throws(()=>act('book:0:3'));assert.throws(()=>act('book:1:1'));
 act('book:2:5','join:0:0');assert.throws(()=>act('join:0:0'));wait(20000);
 assert.throws(()=>act('host:0:1'));act('host:0:0');assert.equal(state().income,1500);
 act('land:0:0','hire:0:0',...rows,'sow:0:2','book:1:4');assert.throws(()=>act('book:0:1'));
 act('cancel:0:0');assert.equal(state().visit,undefined);
});
test('78 village turn and pedestrian crossing clear, lorry blocked at rail',()=>{
 const {route}=careerRun(initialProfile());
 const blocked=(x,z,width,depth)=>[...route.branchRails,...route.objects].some(o=>o.footprint&&overlapsFootprint(rectangleFootprint(x,z,0,width,depth),o.footprint));
 for(let x=1615;x<1637;x++)assert.equal(blocked(x,385,2.5,2.5),false);
 assert.equal(blocked(1631,385,12,12),false);
 assert.equal(blocked(1646,385,.56,.56),false);
 assert.equal(blocked(1646,385,4,2.5),true);
});
test('78 single-player season follows Phase 88 and stays locked after sowing',()=>{
 const {act,profile}=farm();
 act('land:0:0','hire:0:0',...rows);
 for(const season of [0,1,2,3]){
  const p=guestAction(profile(),'village','sow:0:0','seed',{climate:{season}});
  assert.equal(p.driver_life.village.fields[0].seasonal,season<=1);
 }
});
