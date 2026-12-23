import test from 'node:test';
import assert from 'node:assert/strict';
import {bankAction,savings,credit,invoice,branch} from '../src/game/bank.js';
import {reconcile} from '../src/game/bank-clock.js';
import {initialProfile,guestAction,careerRun} from '../src/game/career.js';
import {cityAction} from '../src/game/city-actions.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';

function fixture80(extra={}){
 let p={...initialProfile(),...extra},now=1000;
 const act=(key,id='tx'+p.revision)=>p=bankAction(p,key,id,now,{damage:0});
 return {act,get:()=>p,bank:()=>p.driver_life.bank,wait:n=>now+=n,reload:()=>p=JSON.parse(JSON.stringify(p))};
}
test('80.1–2 old balances, private accounts, request identity and recovery',()=>{
 const {get,act,bank}=fixture80({estate:{leases:{tile:{amount:4000}}},driver_life:{household:{fund:2500}}});
 const old=get();act('in:0:5000:0','once');assert.throws(()=>act('in:0:5000:0','once'));
 act('wire:0:2000:1');act('wire:1:500:2');act('out:2:400:0');
 assert.equal(old.balance,20000);assert.equal(get().balance,15400);
 assert.deepEqual(bank().accounts,[3000,1500,100]);assert.equal(get().driver_life.household.fund,2500);
 assert.deepEqual(old.estate,get().estate);
 for(const k of ['out:1:1501:0','wire:0:1:0','in:0:0:0','in:2:-5:0','in:3:500:0'])assert.throws(()=>act(k));
 assert.match(reconcile(get(),{id:'once',rev:0}),/Đã ghi/);
 assert.match(reconcile(get(),{id:'no',rev:get().revision}),/Chưa ghi/);
 assert.match(reconcile(get(),{id:'no',rev:0}),/thay đổi/);
});
test('80.3–5 fixed terms, early exit, loan balances and absence',()=>{
 const {act,wait,bank,get,reload}=fixture80();
 act('in:0:5000:0');act('save:1:1000:5');
 wait(60000);act('sync:0:0:0');assert.throws(()=>act('sync:0:0:0'));reload();
 wait(120000);act('sync:0:0:0');assert.equal(bank().save.count,4);
 assert.equal(savings(bank().save,240999).interest,0);
 wait(60000);act('close:0:0:0');assert.equal(bank().accounts[0],5100);assert.throws(()=>act('close:0:0:0'));
 act('save:0:500:0');act('close:0:0:0');assert.equal(bank().accounts[0],5100);
 act('loan:2:0:3');assert.ok(bank().tractor);assert.throws(()=>act('loan:2:0:3'));
 const q=credit(get(),2,3);wait(1e10);act('settle:0:0:0');assert.equal(get().balance,15000-q.total);
 assert.throws(()=>act('loan:2:0:0'));assert.throws(()=>act('pay:0:0:0'));
});
test('80.4–5 forced limits on assets and one deferral per loan',()=>{
 const {act,bank,get,wait}=fixture80({balance:7200000,xp:1400});
 act('loan:0:0:0');assert.equal(get().balance,200000);assert.ok(get().owned.includes('vf3'));
 wait(80000);act('defer:0:0:0');assert.equal(bank().loan.due,141000);
 assert.throws(()=>act('defer:0:0:0'));assert.throws(()=>act('pay:0:0:0'));
 const home=bankAction({...initialProfile(),balance:5000000},'loan:1:0:0','a',1);
 assert.equal(home.balance,4000000);assert.ok(home.homes.includes('tile'));
});
test('80.6–7 paid service invoice and no duplicate insurance',()=>{
 const p={...initialProfile(),vehicle:'xforce',owned:['xforce']};
 const covered=bankAction(p,'policy:0:0:0','p',10);
 assert.throws(()=>guestAction(covered,'insure',null,'old',{speed:0,damage:0,energy:100}));
 const repair=guestAction(covered,'service','repair','fix',{damage:8,energy:100,speed:0});
 const bill=repair.driver_life.bank.cover[0].bill;
 assert.equal(bill.amount,4000);assert.equal(bill.rev,2);
 const missing=bankAction(repair,'claim:0:0:0','claim',20);
 assert.throws(()=>bankAction(missing,'review:0:0:0','v',5019));
 const refused=bankAction(missing,'review:0:0:0','v',5020);
 const retry=bankAction(refused,'claim:0:2:0','retry',6000);
 const result=bankAction(retry,'review:0:0:0','pay',11000);
 assert.equal(result.balance,18500);assert.throws(()=>bankAction(result,'review:0:0:0','again',15000));
});
test('80.7 rental, hospital and transport receipts use paid amounts and caps',()=>{
 for(const [i,op,key,paid] of [[1,'property','tile:repair:0',20000],[2,'hospital','pay',3000],[3,'village','ship:1:2',200]]){
  const p=bankAction({...initialProfile(),balance:100000},'policy:'+i+':0:0','policy',1);
  const next=invoice(p,{...p,balance:p.balance+(i===3?2500:-50000),revision:2},op,key);
  const claim=bankAction(next,'claim:'+i+':2:0','c',10);
  const result=bankAction(claim,'review:'+i+':0:0','r',5010);
  assert.equal(result.balance-next.balance,paid);
 }
});
test('80.8 assigned NPC only, wrong role and own claim refused',()=>{
 const {act,wait,get}=fixture80();
 act('shift:2:0:0');wait(11000);
 for(const cmd of ['decide:0:1:1','decide:2:0:1','decide:2:2:1'])assert.throws(()=>act(cmd));
 act('decide:2:1:1');assert.equal(get().balance,20500);assert.throws(()=>act('decide:2:1:1'));
});
test('80.2 accessible counter and ATM by starter house',()=>{
 const {route}=careerRun(initialProfile());
 for(const x of [branch.x-1,branch.x+2]){
  for(let z=-102;z>=-109;z-=.25)assert.ok(![...route.branchRails,...route.objects].some(o=>o.footprint&&overlapsFootprint(rectangleFootprint(x,z,0,.56,.56),o.footprint)));
  assert.equal(cityAction(route,{onFoot:{x,z:-108},datStartedAt:0,datClock:0}).kind,'bank80');
 }
});
