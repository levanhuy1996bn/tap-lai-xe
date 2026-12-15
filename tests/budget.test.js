import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
function report(days){
  return spawnSync(process.execPath,['tools/budget.mjs'],{encoding:'utf8',input:JSON.stringify({
    days,totalDays:30,metrics:[
      {name:'traffic',unit:'GB',used:40,limit:100},
      {name:'messages',unit:'messages',used:600,limit:1000,packageSize:150,packagePrice:2,currency:'USD'}
    ]
  })});
}
test('usage projection flags thresholds and rounds excess to whole packages',()=>{
  const {status,stdout}=report(15);
  assert.equal(status,0);
  const [traffic,messages]=JSON.parse(stdout);
  assert.equal(traffic.status,'Cần theo dõi');
  assert.equal(messages.projected,1200);
  assert.equal(messages.estimatedOverage,4);
  assert.notEqual(report(0).status,0);
});
