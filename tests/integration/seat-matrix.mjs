import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
  const p=await browser.newPage();
  p.on('pageerror',e=>console.error(e.message));
  await p.route('**/seat-test',r=>r.fulfill({contentType:'text/html',body:'<div id="root"></div><script type="module" src="/tests/integration/seat-matrix.jsx"></script>'}));
  await p.goto('http://localhost:5173/seat-test');
  await p.waitForFunction(()=>window.matrixResult);
  const rows=await p.evaluate(()=>window.matrixResult);
  console.log(rows.length,Math.max(...rows.map(r=>r.top)),Math.min(...rows.map(r=>r.bottom)));
  assert.equal(rows.length,32);
  for(const r of rows)assert.ok(r.top<1.62&&Math.abs(r.bottom-.58)<.01,JSON.stringify(r));
  writeFileSync('docs/phase-85/seat-matrix.json',JSON.stringify(rows,null,2));
}finally{await browser.close()}
