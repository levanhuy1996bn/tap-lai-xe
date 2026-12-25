import {pages as game,resolveRoute} from '../src/game/routes.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {documents,origin,discovery} from '../tools/discovery.mjs';
import {activities,findActivities} from '../src/game/guide-data.js';
import {readFileSync} from 'node:fs';

const files=documents();
test('sitemap contains exactly the canonical HTML pages and no fragments',()=>{
  const pages=new Map(files);
  const {rewrites}=JSON.parse(readFileSync('vercel.json'));
  for(const key of Object.keys(game)){
    if(key)assert.ok(rewrites.some(r=>r.source==='/'+key&&r.destination==='/index.html'));
    const html=discovery.transformIndexHtml(readFileSync('index.html','utf8'),{path:'/'+key});
    assert.ok(html.includes('<h1>'+game[''][0]+'</h1>'));
    pages.set(key||'index.html',html);
  }
  const urls=[...files.get('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(urls.length,4);
  assert.equal(new Set(urls).size,4);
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
  assert.match(llms,/^# Việt Nam Life\n\n> /);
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

test('legacy bookmarks, retired room links and auth fragments',()=>{
  const read=path=>resolveRoute(new URL(path,origin));
  for(const key of Object.keys(game))assert.equal(read('/#'+(key||'sanh')).url,'/'+key);
  for(const slug of ['sa-hinh/manual','kham-pha/ky-nang','truong-lai','ly-thuyet','lai-tu-do/xforce','duong-truong','ky-sat-hach/ly-thuyet']){
    assert.deepEqual(read('/#'+slug),{route:'',url:'/'});
    assert.deepEqual(read('/'+slug),{route:'',url:'/'});
  }
  assert.equal(read('/ly-thuyet?code=abc#access_token=secret').url,'/?code=abc#access_token=secret');
  assert.equal(read('/gara#access_token=secret').url,null);
  // Shared multiplayer links from older builds open the journey instead of a dead page.
  for(const link of ['/#doan-xe/id/secret','/doan-xe','/doan-xe/the-gioi/city','/cong-dong'])assert.deepEqual(read(link),{route:'',url:'/'});
});

test('retired driving school has no routes or published guides',()=>{
  for(const key of ['truong-lai','ly-thuyet','lai-tu-do']){
    assert.ok(!game[key]);
    for(const file of ['sitemap.xml','llms.txt','index.md'])assert.ok(!files.get(file).includes('/'+key));
  }
  assert.ok(!files.has('so-tay/truong-lai.html'));
  for(const key of ['kham-pha','nghe-nghiep']){
    assert.ok(!files.get('sitemap.xml').includes('<loc>'+origin+'/'+key+'</loc>'));
    assert.ok(!files.get('llms.txt').includes(']('+origin+'/'+key+')'));
  }
});
test('activity search handles Vietnamese accents, words in any order and empty results',()=>{
  assert.deepEqual(findActivities(' '),activities);
  assert.equal(findActivities('THUONG  cuu')[0][0],'Nhận ca dịch vụ');
  assert.equal(findActivities('bong da')[0][0],'Chơi thể thao');
  assert.deepEqual(findActivities('zzzzzzz'),[]);
});
