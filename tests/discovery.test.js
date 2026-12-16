import {pages as game,resolveRoute} from '../src/game/routes.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {documents,origin,discovery} from '../tools/discovery.mjs';
import {activities} from '../src/game/guide-data.js';
import {readFileSync} from 'node:fs';

const files=documents();
test('sitemap contains exactly the canonical HTML pages and no fragments',()=>{
  const pages=new Map(files);
  const {rewrites}=JSON.parse(readFileSync('vercel.json'));
  for(const key of Object.keys(game)){
    if(key)assert.ok(rewrites.some(r=>r.source==='/'+key&&r.destination==='/'+key+'.html'));
    const html=discovery.transformIndexHtml(readFileSync('index.html','utf8'),{path:'/'+key});
    assert.ok(html.includes('<h1>'+game[key][0]+'</h1>'));
    pages.set(key||'index.html',html);
  }
  const urls=[...files.get('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(urls.length,16);
  assert.equal(new Set(urls).size,16);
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
    assert.ok(Object.hasOwn(game,u.pathname.slice(1))||files.has(u.pathname.slice(1)));
  }
  for(const [name,slug] of activities){
    assert.ok(llms.includes('/so-tay/'+slug+'.md'));
    assert.ok(files.get('so-tay/'+slug+'.md').includes('## '+name));
  }
});

test('legacy bookmarks, protected invitations and auth fragments',()=>{
  const read=path=>resolveRoute(new URL(path,origin));
  for(const key of Object.keys(game))assert.equal(read('/#'+(key||'sanh')).url,'/'+key);
  assert.equal(read('/#sa-hinh/manual').url,'/lai-tu-do/manual');
  assert.equal(read('/#kham-pha/ky-nang').url,'/kham-pha/ky-nang');
  assert.equal(read('/gara#access_token=secret').url,null);
  const old=read('/#doan-xe/id/secret');
  assert.equal(old.url,'/doan-xe#room/id/secret');
  assert.equal(read(old.url).route,old.route);
});
