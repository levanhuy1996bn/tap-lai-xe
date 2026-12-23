import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage({viewport:{width:1540,height:1360}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(/Shader Error|WebGL: INVALID|CONTEXT_LOST/i.test(m.text()))errors.push(m.text())});
  await p.route('**/fleet-test',r=>r.fulfill({contentType:'text/html',body:'<div id="root"></div><script type="module" src="/tests/integration/fleet85.jsx"></script>'}));
  await p.goto('http://localhost:5173/fleet-test');
  await p.waitForFunction(()=>window.fleet);
  const rows=await p.evaluate(()=>fleet);
  console.log(rows.length,rows.filter(r=>!(r.width>30&&r.height>20)));
  assert.ok(rows.length>=34&&rows.every(r=>r.width>30&&r.height>20));
  await testShot(p.locator('canvas'),{path:'docs/phase-85/fleet.jpg'});
  writeFileSync('docs/phase-85/fleet.json',JSON.stringify(rows,null,2));
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
