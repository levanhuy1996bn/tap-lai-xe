import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile,guestAction} from '../src/game/career.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {goods,shopTarget,shops,shopX,shopZ,giftShopAt} from '../src/game/gift-shop.js';
const {route,car}=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
test('10 kiểu cửa hàng',()=>assert.equal(new Set(route.churches.map(c=>shops[c.id][4])).size,10));
for(const site of route.churches)test(site.label+' · chọn, thanh toán và lưu kỷ vật',()=>{
  const point=(x,z)=>({x:site.x+shopX+x,z:site.z+shopZ+z});
  for(let z=-3;z<=14;z+=.25)assert.ok(clearForPlayer(route,car,point(0,z)),String(z));
  const counter=point(0,-3);
  assert.equal(giftShopAt(counter,route),site);
  assert.equal(shopTarget(counter,site),'counter');
  let profile={...initialProfile(),balance:50000,driver_life:{contract:2}};
  for(const item of goods){
    const shelf=point(Math.sign(item.x)*3,item.z);
    for(let x=0;x<=3;x+=.25)assert.ok(clearForPlayer(route,car,point(Math.sign(item.x)*x,item.z)));
    assert.equal(shopTarget(shelf,site),item);
    const key=site.id+':'+item.id;
    const pay=(p,person,k=key)=>guestAction(p,'gift',k,'test',{onFoot:person});
    assert.throws(()=>pay(profile,shelf));
    assert.throws(()=>pay(profile,null));
    assert.throws(()=>pay(profile,counter,'wrong:candle'));
    assert.throws(()=>pay({...profile,balance:item.price-1},counter));
    const next=pay(profile,counter);
    assert.equal(next.balance,profile.balance-item.price);
    assert.equal(next.transactions[0].amount,-item.price);
    assert.equal(next.driver_life.gifts[key],true);
    assert.throws(()=>pay(next,counter));
    profile=next;
  }
  assert.equal(profile.driver_life.contract,2);
  assert.equal(Object.keys(profile.driver_life.gifts).length,4);
});
