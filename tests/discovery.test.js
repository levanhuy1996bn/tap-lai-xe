import test from 'node:test';
import assert from 'node:assert/strict';
import {documents,origin,discovery} from '../tools/discovery.mjs';
import {activities} from '../src/game/guide-data.js';
import {readFileSync} from 'node:fs';

const files=documents();
test('sitemap contains exactly the canonical HTML pages and no fragments',()=>{
  const pages=new Map(files);
  pages.set('index.html',discovery.transformIndexHtml(readFileSync('index.html','utf8')));
  const urls=[...files.get('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(urls.length,6);
  assert.equal(new Set(urls).size,6);
  for(const loc of urls){
    const u=new URL(loc);
    assert.equal(u.origin,origin);
    assert.equal(u.hash+u.search,'');
    const html=pages.get(u.pathname.slice(1)||'index.html');
    assert.ok(html.includes('rel="canonical" href="'+loc+'"'));
    assert.ok(html.includes('rel="describedby" href="/llms.txt"'));
    assert.ok(files.has(html.match(/type="text\/markdown" href="\/([^"]+)"/)[1]));
  }
  assert.ok(files.get('robots.txt').includes('Sitemap: '+origin+'/sitemap.xml'));
});
test('llms links resolve to public files, covering every in-game guide topic',()=>{
  const llms=files.get('llms.txt');
  assert.match(llms,/^# Vietnam Driving Online\n\n> /);
  for(const [,href] of llms.matchAll(/\]\(([^)]+)\)/g)){
    const u=new URL(href);
    assert.equal(u.origin,origin);
    assert.ok(href===origin+'/'||files.has(u.pathname.slice(1)));
  }
  for(const [name,slug] of activities){
    assert.ok(llms.includes('/so-tay/'+slug+'.md'));
    assert.ok(files.get('so-tay/'+slug+'.md').includes('## '+name));
  }
});
