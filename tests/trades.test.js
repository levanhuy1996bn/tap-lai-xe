import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceAction,orderFor,tradeJobs} from '../src/game/service-shift.js';

const base={balance:0,revision:0,xp:0};
const order=p=>p.driver_life.work.shift;
const pick=(p,now,wrong=false)=>{
  const s=order(p),o=orderFor(s);
  assert.equal(new Set(o.options).size,3);
  return serviceAction(p,['pick',s.done,s.step,(o.answer+Number(wrong))%3].join(':'),now);
};
test('all trades save progress and level independently without driving XP',()=>{
  let p=base;
  assert.equal(tradeJobs({},false).filter(j=>!j.locked).length,22);
  for(let v=2;v<=15;v++){
    assert.throws(()=>serviceAction(p,'start:'+v+':1'));
    for(const mode of [0,1,1,2]){
      p=serviceAction(p,'start:'+v+':'+mode);
      assert.throws(()=>serviceAction(p,'finish'));
      assert.throws(()=>serviceAction(p,'pick:0:0:3'));
      p=pick(p,100,true);
      assert.equal(order(p).step,0);
      for(let i=0;i<6*(mode+1);i++)p=pick(JSON.parse(JSON.stringify(p)),100);
      p=serviceAction(p,'finish');
      assert.equal(p.driver_life.work.review.stars,4);
      assert.throws(()=>serviceAction(p,'finish'));
    }
    assert.equal(p.driver_life.work.skills[v],8);
  }
  assert.equal(p.xp,0);
  assert.equal(p.driver_life.work.deliveries.length,5);
});
test('cash, returns, shelf counts, recipes and stock follow the order',()=>{
  for(const [venue,seed,answers] of [
    [2,0,['T18','B15','33.000 ₫','50.000 ₫','17.000 ₫','In hóa đơn']],
    [3,1,['Đối chiếu hóa đơn','S12','Hàng lỗi','Đổi cùng mã','Sữa S12','Cách ly hàng lỗi']],
    [4,0,['T18','14','7','Kệ T18','7','Ghi nhận xuất kho']],
    [5,1,['Mì','4','Bò','Trụng mì','Xào bò','Bàn 4']],
    [6,0,['Bột mì','2','Men','Ủ bột','Nướng 200°C','Bàn 2']]
  ]){
    answers.forEach((a,step)=>{
      const o=orderFor({venue,seed,done:0,step});
      assert.equal(o.options[o.answer],a);
      if(venue>=5)assert.equal(o.stock,step<2?12:12-2*(1+seed));
    });
  }
});
test('rush penalty, dispatch once and owned cafe bonus',()=>{
  let p=serviceAction({...base,business:{cafe:{}},driver_life:{work:{skills:{7:2}}}},'start:7:1',0);
  for(let i=0;i<6;i++)p=pick(p,100);
  assert.equal(order(p).deadline,60100);
  assert.throws(()=>serviceAction(p,'pick:0:5:1'));
  for(let i=0;i<6;i++)p=pick(p,60101);
  p=serviceAction(p,'finish',60102);
  assert.equal(p.balance,80000);
  assert.equal(p.driver_life.work.review.stars,4);
  assert.deepEqual(p.driver_life.work.deliveries.map(d=>d.to),['Khu nhà trọ','Showroom']);
});
test('prep counter replenishes only the shortfall from the reserve',()=>{
  const order=step=>orderFor({venue:6,seed:0,done:1,step});
  assert.equal(order(0).counter,2);
  assert.equal(order(0).options[order(0).answer],'Lấy 2 phần từ kho');
  assert.equal(order(1).counter,4);
  assert.equal(order(1).stock,10);
  assert.equal(order(2).counter,0);
  assert.equal(order(2).stock,6);
});

test('field assignments use two scenarios, independent requirements and no kitchen timer',()=>{
  for(let venue=8;venue<=15;venue++){
    const scenarios=new Set();
    for(let seed=0;seed<4;seed++){
      for(let step=0;step<6;step++){
        const o=orderFor({venue,seed,step,done:0});
        scenarios.add(o.name);
        assert.equal(new Set(o.options).size,3);
        assert.ok(o.options[o.answer]);
      }
    }
    assert.equal(scenarios.size,2);
    let p=serviceAction({...base,driver_life:{work:{skills:{[venue]:2}}}},'start:'+venue+':1');
    for(let i=0;i<6;i++)p=pick(p,100);
    assert.equal(order(p).deadline,undefined);
    assert.equal(order(p).done,1);
    p=serviceAction(p,'leave');
    assert.equal(p.balance,0);
    assert.equal(p.driver_life.work.skills[venue],2);
  }
  for(const id of ['24','01','-1','110'])assert.throws(()=>serviceAction(base,'start:'+id+':0'));
});

test('room assignment, tour, photo formats and acceptance match the brief',()=>{
  for(const [venue,seed,step,answer] of [
    [8,1,2,'Phòng 305'],[8,0,3,'400.000 ₫'],[9,1,3,'3'],
    [10,0,2,'Phố đi bộ'],[10,1,5,'12 khách'],
    [11,1,2,'Khung dọc 4:5'],[11,0,3,'Cận cảnh 1:1'],[11,1,5,'Giao cho Lan'],
    [12,0,1,'Thước đo lưỡi'],[13,1,2,'Gioăng mới'],[13,0,4,'Đèn sáng ổn định'],
    [14,1,5,'Nghiệm thu · Thùng còn chỗ'],[15,0,4,'Đất đủ ẩm']
  ]){
    const o=orderFor({venue,seed,step,done:0});
    assert.equal(o.options[o.answer],answer);
  }
});

function finishCommunity(p,key){
  p=serviceAction(p,key);
  while(order(p).step<6)p=pick(JSON.parse(JSON.stringify(p)),100);
  return serviceAction(p,'finish',200);
}

test('supply from every producer to both buyers, cancellation and single bonus',()=>{
  for(const product of [0,1,2])for(const buyer of [0,1]){
    const sale='start:19:0:'+product+':'+buyer;
    assert.throws(()=>serviceAction(base,sale));
    let p=finishCommunity(base,'start:'+(16+product)+':0');
    if(product===0)assert.equal(p.supply,-1);
    const stock=p.driver_life.work.stock;
    assert.equal(stock[product],1);
    const left=serviceAction(pick(serviceAction(p,sale),100),'leave');
    assert.deepEqual(left.driver_life.work.stock,stock);
    p=finishCommunity(left,sale);
    assert.throws(()=>serviceAction(p,sale));
    const lot=3+buyer*3+product;
    assert.equal(p.driver_life.work.stock[lot],1);
    const v=buyer?2:5,job='start:'+v+':0';
    const row=tradeJobs(p.driver_life.work,false).find(j=>j.id===job);
    assert.equal(row.lot,lot);
    const done=finishCommunity(p,job);
    assert.equal(done.balance-p.balance,row.pay);
    assert.equal(done.driver_life.work.stock[lot],0);
    assert.equal(finishCommunity(done,job).balance-done.balance,row.pay-5000);
    assert.throws(()=>serviceAction(done,'finish'));
  }
});
test('three-lot sale cannot start short and never updates the previous profile',()=>{
  const p={...base,driver_life:{work:{skills:{19:6},stock:{0:2,1:3}}}};
  for(const key of ['start:19:2:0:1','start:19:0:3:0','start:19:0:1:2','start:19:0','start:20:0:0:1'])
    assert.throws(()=>serviceAction(p,key));
  const done=finishCommunity(p,'start:19:2:1:1');
  assert.deepEqual(done.driver_life.work.stock,{0:2,1:0,7:3});
  assert.equal(p.driver_life.work.stock[1],3);
});
test('fictional appointments direct each visitor to the right handover desk',()=>{
  for(const [venue,places] of [[20,['Quầy mượn','Phòng đọc']],[21,['Bàn dụng cụ','Bàn nhạc cụ']],
    [22,['Quầy 1','Quầy 2']],[23,['Phòng Hoa Sen','Bàn tiếp nhận']]]){
    for(const seed of [0,1]){
      const answer=step=>{
        const o=orderFor({venue,seed,done:0,step});
        return o.options[o.answer];
      };
      assert.equal(answer(3),seed?'14h30':'9h30');
      assert.equal(answer(5),places[seed]);
    }
    const done=finishCommunity(base,'start:'+venue+':0');
    assert.equal(done.driver_life.work.skills[venue],2);
    assert.equal(done.xp,0);
  }
});
