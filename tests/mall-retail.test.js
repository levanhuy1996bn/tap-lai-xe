import assert from 'node:assert/strict';
import test from 'node:test';
import {guestAction,initialProfile} from '../src/game/career.js';
import {mallOrders,wornColor,retailAction,atMall} from '../src/game/mall-retail.js';
const car={onFoot:{x:420,z:-124}};
const buy=(p,key)=>guestAction(p,'mall',key,'retail',car);

test('Phòng thử · mua, đổi có bù, mặc, cởi và ngăn trả áo đã mặc',()=>{
  const p=initialProfile();
  const red=buy(p,'buy:coral');
  assert.equal(red.transactions[0].amount,-3500);
  const green=buy(red,'swap:coral');
  assert.equal(green.balance,16000);
  assert.equal(wornColor(green),undefined);
  assert.ok(mallOrders(red).coral);
  const wearing=buy(green,'use:jade');
  assert.equal(wornColor(wearing),'#008c89');
  assert.throws(()=>buy(wearing,'refund:jade'));
  assert.throws(()=>buy(wearing,'swap:jade'));
  assert.equal(wornColor(buy(wearing,'use:jade')),undefined);
  assert.throws(()=>buy({...red,balance:499},'swap:coral'));
});
test('Giao đúng nhà đã chọn, lắp vào ô trống, từ chối giao và hoàn trùng',()=>{
  const p=buy({...initialProfile(),balance:40000,homes:['room','tile'],estate:{rooms:{room:{bed:0,lamp:1}}}},'buy:plant');
  assert.equal(mallOrders(p).plant.home,'room');
  assert.throws(()=>buy(p,'swap:plant'));
  const delivered=retailAction({...p,home:'tile'},'install:plant');
  assert.deepEqual(delivered.estate.rooms.room,{bed:0,lamp:1,plant:2});
  assert.equal(delivered.balance,25000);
  assert.throws(()=>buy(delivered,'refund:plant'));
  assert.throws(()=>buy({...delivered,home:'room'},'buy:plant'));
  assert.throws(()=>buy(p,'buy:plant'));
  assert.throws(()=>buy({...p,estate:{leases:{room:{}}}},'install:plant'));
});
test('Bốn trung tâm · kiểm tra thành phố và vị trí, từ chối mã lạ',()=>{
  const p=initialProfile();
  for(const [x,z] of [[333,-366],[-367,260.8],[420,-108]])assert.ok(atMall(p,{x,z}));
  assert.equal(atMall(p,{x:16,z:0}),false);
  const coast={...p,driver_life:{arrival:3}};
  assert.throws(()=>buy(coast,'buy:play'));
  assert.equal(retailAction(coast,'buy:play',{onFoot:{x:16,z:0}}).balance,19000);
  for(const k of ['buy:constructor','buy:film:0','refund:lamp','buy:lamp','use:play'])assert.throws(()=>buy(p,k));
});
test('Vé một lượt, bữa ăn cộng thời gian, trả hàng nguyên niêm phong đúng một lần',()=>{
  let p=initialProfile();
  for(const id of ['film','play']){
    p=buy(p,'buy:'+id);
    assert.throws(()=>buy(p,'refund:'+id));
    p=buy(p,'use:'+id);
    assert.throws(()=>buy(p,'use:'+id));
  }
  p=retailAction(p,'buy:rice',car,1);
  p=retailAction(p,'buy:noodle',car,2);
  assert.equal(p.driver_life.meal,1200001);
  assert.throws(()=>buy(p,'refund:rice'));
  for(const id of ['radio','bay']){
    const item=buy(p,'buy:'+id);
    assert.throws(()=>buy(buy(item,'use:'+id),'refund:'+id));
    const returned=buy(item,'refund:'+id);
    assert.equal(returned.balance,p.balance);
    assert.throws(()=>buy(returned,'refund:'+id));
  }
});
