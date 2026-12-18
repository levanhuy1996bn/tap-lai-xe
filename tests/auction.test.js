import test from 'node:test';
import assert from 'node:assert/strict';
import {dealerPrice,bidStatus} from '../src/game/auction.js';

const p={balance:30000000,xp:1400,revision:1,owned:['xforce']};
const lot={model:'vf3',price:35000000,xp:1400,next:23800000,step:350000,repair:1750000,revision:1,ends:10000};
test('Đấu giá · chặn giá cũ, hết giờ, trùng xe và thiếu tiền',()=>{
  assert.equal(bidStatus(p,lot,9999).reason,'');
  assert.ok(bidStatus(p,lot,10000).reason);
  for(const update of [{xp:1399},{balance:1},{owned:['vf3']},{revision:2},{active:{}}])
    assert.ok(bidStatus({...p,...update},lot,0).reason);
  for(const update of [{pending:{}},{mine:true},{next:lot.price+lot.step}])
    assert.ok(bidStatus(p,{...lot,...update},0).reason);
});
test('Phục chế · tính đúng giá giữ, chi phí và lỗ khi đấu cao',()=>{
  assert.equal(dealerPrice(lot.price),21000000);
  assert.equal(dealerPrice(lot.price,{auction:{restored:true}}),26600000);
  assert.equal(bidStatus(p,lot,0).profit,1050000);
  assert.equal(bidStatus(p,{...lot,mine:true},0).profit,1400000);
  assert.ok(bidStatus(p,{...lot,next:30000000},0).profit<0);
});
