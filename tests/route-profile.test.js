import test from 'node:test';
import assert from 'node:assert/strict';
import {deviceSample,summary} from '../tools/route-metrics.mjs';

test('Đọc nhiệt pin và PSS của tiến trình, giữ null nếu máy không cung cấp',()=>{
  assert.deepEqual(deviceSample('USB powered: true\n level: 155\n scale: 200\n temperature: 327','TOTAL PSS: 174080 TOTAL RSS: 222222'),
    {batteryPct:77.5,plugged:true,batteryC:32.7,chromePssMiB:170});
  assert.deepEqual(deviceSample('',''),{batteryPct:null,plugged:null,batteryC:null,chromePssMiB:null});
});
test('Tổng hợp theo thời gian thực, tách truy vấn GPU chưa trả về',()=>{
  const rows=Array.from({length:20},()=>({ms:20,calls:41,tris:124}));
  assert.equal(summary(rows).gpuMs,null);
  Object.assign(rows[0],{ms:120,gpu:2.4});
  assert.deepEqual(summary(rows),{frames:20,fps:40,p95ms:20,slow:1,gpuMs:2.4,gpuSamples:1,calls:41,triangles:124});
  assert.throws(()=>summary([]));
});
