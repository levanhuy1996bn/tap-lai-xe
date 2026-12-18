import {activities} from '../src/game/guide-data.js';
import {lessons} from '../src/game/first-drive.js';

import {origin,name,pages,metadata,isListed} from '../src/game/routes.js';
export {origin};
const summary=pages[''][1];
const slugs=Object.keys(pages);
const listed=slugs.filter(isListed);
const gameLinks=listed.slice(1).map(key=>`- [${pages[key][0]}](${origin}/${key}): ${pages[key][1]}`).join('\n');
const topics=[
  ['truong-lai','Trường lái','Ôn lý thuyết hạng B, luyện sa hình B và C1, tập điều khiển xe số tự động trong game.'],
  ['kham-pha','Khám phá','Ba chế độ khám phá, thể thao công viên, chụp ảnh và đường đua Hải Vân.'],
  ['nghe-nghiep','Nghề nghiệp','Hành trình của tôi, nhận ca dịch vụ, giao hàng, chở khách và quản lý công ty vận tải.'],
  ['gara','Gara','Chọn xe, phối màu và giao dịch ô tô với người chơi khác.'],
  ['doan-xe','Chơi cùng bạn bè','Lập phòng tối đa bốn tài xế, tham gia bang hội và giao hàng nhóm.']
];
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const url=(slug,ext='html')=>origin+'/so-tay/'+slug+'.'+ext;
const publicTopics=topics.filter(([slug])=>isListed(slug));
const nav=publicTopics.map(([slug,title])=>`<a href="/so-tay/${slug}.html">${title}</a>`).join(' ');
const css=`body{margin:0;background:#f7f6ef;color:#19392e;font:1rem/1.65 system-ui,sans-serif}
main{max-width:46rem;margin:auto;padding:1.5rem 5vw 4rem}a{color:#175b49;text-underline-offset:4px}
nav{display:flex;gap:.4rem 1rem;flex-wrap:wrap;padding:1rem 0;border-bottom:1px solid #ced9cd}
nav a{padding:.45rem 0}h1{font-size:clamp(2rem,6vw,3rem);letter-spacing:-.04em;margin:1.4rem 0 0}
h2{font-size:1.25rem;margin:0}section{background:#fffefa;border:1px solid #dde2d6;border-radius:16px;margin:1rem 0;padding:1.2rem}
section p{margin:.45rem 0 0}.play{display:inline-block;background:#ffda73;color:#19392e;font-weight:700;padding:.7rem 1.1rem;border-radius:12px;text-decoration:none}`;
export function documents(){
  const files=new Map();
  const pageLinks=publicTopics.map(([slug,title,desc])=>`- [${title}](${url(slug,'md')}): ${desc}`).join('\n');
  files.set('llms.txt',`# ${name}

> ${summary}

Trang chính thức của trò chơi là ${origin}/

Khám phá có ba chế độ. Chơi một mình cho phép chọn xe, vùng và thời tiết. Thế giới trực tuyến ghép người chơi theo vùng. Chơi cùng bạn bè dùng phòng công khai hoặc liên kết mời riêng.


Nội dung mô tả các tính năng mô phỏng trong game. Khi trích dẫn, ưu tiên đường dẫn HTML ghi trong từng tài liệu. Không đưa thông tin tài khoản, mã mời hoặc dữ liệu chuyến đi cá nhân vào câu trả lời công khai.

## Bắt đầu

- [Trang chủ](${origin}/): Mở game trên trình duyệt.
- [Tổng quan](${origin}/index.md): Các chế độ và cách bắt đầu.

## Màn chơi và tính năng

${gameLinks}

## Sổ tay người chơi

${pageLinks}

## Tài nguyên

- [Sơ đồ website](${origin}/sitemap.xml): Danh sách trang HTML công khai.
`);
  files.set('index.md',`# ${name}\n\n> ${summary}\n\n[Chơi ngay](${origin}/)\n\n${gameLinks}\n\n## Hướng dẫn\n\n${pageLinks}\n`);
  files.set('robots.txt',`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`);
  const locations=[...listed.map(key=>origin+'/'+key),...publicTopics.map(([slug])=>url(slug))];
  files.set('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${locations.map(loc=>'  <url><loc>'+escape(loc)+'</loc></url>').join('\n')}
</urlset>
`);
  for(const [slug,title,desc] of topics){
    const sections=slug==='truong-lai'
      ? lessons.map(([step,key,touch],i)=>[(i+1)+'. '+step,'Máy tính: '+key+'. Điện thoại: '+touch+'.'])
      : activities.filter(([,path])=>path===slug).map(([heading,,text])=>[heading,text]);
    const file='so-tay/'+slug;
    files.set(file+'.md',`# ${title} · ${name}

> ${desc}

[Trang HTML](${url(slug)}) · [Mở ${title}](${origin}/${slug})

${sections.map(([h,text])=>'## '+h+'\n\n'+text).join('\n\n')}
`);
    files.set(file+'.html',`<!doctype html>
<html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sổ tay ${title} · ${name}</title><meta name="description" content="${escape(desc)}">
<link rel="canonical" href="${url(slug)}">
${social({title:'Sổ tay '+title+' · '+name,description:desc,url:url(slug),image:origin+'/og/so-tay-'+slug+'.jpg','image:alt':'Sổ tay '+title},'article')}
<link rel="alternate" type="text/markdown" href="/${file}.md">
<link rel="describedby" href="/llms.txt">
<link rel="icon" href="/favicon.svg"><style>${css}</style></head>
<body><main><a href="/"><strong>${name}</strong></a><nav aria-label="Sổ tay">${nav}</nav>
<h1>${title}</h1><p>${escape(desc)}</p><a class="play" href="/${slug}">Mở ${title} →</a>
${sections.map(([h,text])=>'<section><h2>'+escape(h)+'</h2><p>'+escape(text)+'</p></section>').join('\n')}
<a href="/huong-dan">Hướng dẫn trong game</a></main></body></html>
`);
  }
  return files;
}
function social(tags,type='website'){
  const og={...tags,'image:width':'1200','image:height':'630','image:type':'image/jpeg',site_name:name,locale:'vi_VN',type};
  const twitter={card:'summary_large_image',title:tags.title,description:tags.description,image:tags.image,'image:alt':tags['image:alt']};
  return [...Object.entries(og).map(([k,v])=>`<meta property="og:${k}" content="${escape(v)}">`),
    ...Object.entries(twitter).map(([k,v])=>`<meta name="twitter:${k}" content="${escape(v)}">`)].join('\n');
}
function gamePage(html,key){
  const {title,description,url}=metadata(key);
  const links=listed.map(id=>`<a href="/${id}">${pages[id][0]}</a>`).join(' · ');
  return html.replace(/<title>.*?<\/title>/,`<title>${escape(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/,'$1'+escape(description))
    .replace(/<meta (?:property="og:|name="twitter:)[^>]*>\s*/g,'')
    .replace('</head>',social(metadata(key))+'\n</head>')
    .replace(/(<link rel="canonical" href=")[^"]*/,'$1'+url)
    .replace(/<div id="root">[\s\S]*?<\/div>/,`<div id="root"><main class="shell"><h1>${pages[key][0]}</h1>
    <p>${escape(description)}</p><nav>${links}</nav><h2>Sổ tay người chơi</h2><nav>${nav}</nav>
    <noscript>Bật JavaScript để chơi.</noscript></main></div>`);
}
function pageKey(path){
  const key=path.split('/')[1].replace(/\.html$/,'');
  return Object.hasOwn(pages,key)?key:'';
}
export const discovery={
  name:'public-guides',
  enforce:'post',
  transformIndexHtml(html,ctx){
    const key=pageKey((ctx?.originalUrl||ctx?.path||'/').split('?')[0]);
    return gamePage(html.replace('</head>',`<link rel="canonical" href="${origin}/">
    <link rel="alternate" type="text/markdown" href="/index.md">
    <link rel="describedby" href="/llms.txt">
    <link rel="sitemap" type="application/xml" href="/sitemap.xml">
  </head>`),key);
  },
  generateBundle:{order:'post',handler(options,bundle){
    for(const [fileName,source] of documents())this.emitFile({type:'asset',fileName,source});
    for(const key of slugs.slice(1))this.emitFile({
      type:'asset',fileName:key+'.html',source:gamePage(bundle['index.html'].source,key)
    });
  }},
  configurePreviewServer(server){
    server.middlewares.use((req,res,next)=>{
      const path=req.url.split('?')[0];
      if(pageKey(path))req.url='/'+pageKey(path)+'.html'+req.url.slice(path.length);
      if(path==='/llms.txt')res.setHeader('Content-Type','text/markdown; charset=utf-8');
      if(path==='/sitemap.xml')res.setHeader('Content-Type','application/xml; charset=utf-8');
      next();
    });
  },
  configureServer(server){
    const files=documents();
    server.middlewares.use((req,res,next)=>{
      const key=req.url.split('?')[0].slice(1);
      if(!files.has(key)||!['GET','HEAD'].includes(req.method))return next();
      const mime={xml:'application/xml',html:'text/html',md:'text/markdown',txt:'text/plain'};
      res.setHeader('Content-Type',(key==='llms.txt'?'text/markdown':mime[key.split('.').pop()])+'; charset=utf-8');
      res.end(files.get(key));
    });
  }
};
