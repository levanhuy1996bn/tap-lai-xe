import test from 'node:test';
import assert from 'node:assert/strict';
import {plateOffer} from '../src/game/plate.js';
test('plate preview matches 030 tiers and uses the five digits after the series',()=>{
  assert.equal(plateOffer('99a-123456'),null);
  assert.equal(plateOffer(''),null);
  assert.equal(plateOffer(' 99 ab-123.45 ').number,'99AB-123.45');
  for(const [digits,price] of [['12347',150000],['12321',500000],['12777',500000],
    ['18888',1500000],['01234',1500000],['56789',1500000],['11111',5000000]]){
    assert.equal(plateOffer('30A1-'+digits).price,price);
  }
});
