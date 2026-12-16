import {activities} from '../src/game/guide-data.js';
import {lessons} from '../src/game/first-drive.js';

// A fixed public origin keeps preview URLs and private room fragments out of search results.
export const origin='https://tap-lai-xe.vercel.app';
const name='Vietnam Driving Online';
const summary='Trò chơi lái xe 3D trên trình duyệt. Tập lái, khám phá đường phố, nhận việc và đi cùng bạn bè trên máy tính hoặc điện thoại.';
const topics=[
  ['truong-lai','Trường lái','Ôn lý thuyết hạng B, luyện sa hình B và C1, tập điều khiển xe số tự động trong game.'],
  ['kham-pha','Khám phá','Chọn vùng, đi bộ trong thành phố, chụp ảnh và thử đua tính giờ.'],
  ['nghe-nghiep','Nghề nghiệp','Nhận đơn, chở khách, tích tiền trong game và quản lý công ty vận tải.'],
  ['gara','Gara','Chọn xe, phối màu và giao dịch ô tô với người chơi khác.'],
  ['doan-xe','Đoàn xe','Lập phòng tối đa bốn tài xế, tham gia bang hội và giao hàng nhóm.']
];
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const url=(slug,ext='html')=>origin+'/so-tay/'+slug+'.'+ext;
const nav=topics.map(([slug,title])=>`<a href="/so-tay/${slug}.html">${title}</a>`).join(' ');
const css=`body{margin:0;background:#f7f6ef;color:#19392e;font:1rem/1.65 system-ui,sans-serif}
main{max-width:46rem;margin:auto;padding:1.5rem 5vw 4rem}a{color:#175b49;text-underline-offset:4px}
nav{display:flex;gap:.4rem 1rem;flex-wrap:wrap;padding:1rem 0;border-bottom:1px solid #ced9cd}
nav a{padding:.45rem 0}h1{font-size:clamp(2rem,6vw,3rem);letter-spacing:-.04em;margin:1.4rem 0 0}
h2{font-size:1.25rem;margin:0}section{background:#fffefa;border:1px solid #dde2d6;border-radius:16px;margin:1rem 0;padding:1.2rem}
section p{margin:.45rem 0 0}.play{display:inline-block;background:#ffda73;color:#19392e;font-weight:700;padding:.7rem 1.1rem;border-radius:12px;text-decoration:none}`;
export function documents(){
  const files=new Map();
  const pageLinks=topics.map(([slug,title,desc])=>`- [${title}](${url(slug,'md')}): ${desc}`).join('\n');
  files.set('llms.txt',`# ${name}

> ${summary}

Trang chính thức: ${origin}/

Nội dung mô tả các tính năng mô phỏng trong game. Khi trích dẫn, ưu tiên đường dẫn HTML ghi trong từng tài liệu. Không đưa thông tin tài khoản, mã mời hoặc dữ liệu chuyến đi cá nhân vào câu trả lời công khai.

## Bắt đầu

- [Trang chủ](${origin}/): Mở game trên trình duyệt.
- [Tổng quan](${origin}/index.md): Các chế độ và cách bắt đầu.

## Sổ tay người chơi

${pageLinks}

## Tài nguyên

- [Sơ đồ website](${origin}/sitemap.xml): Danh sách trang HTML công khai.
`);
  files.set('index.md',`# ${name}\n\n> ${summary}\n\n[Chơi ngay](${origin}/)\n\n## Hướng dẫn\n\n${pageLinks}\n`);
  files.set('robots.txt',`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`);
  const locations=[origin+'/',...topics.map(([slug])=>url(slug))];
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

[Trang HTML](${url(slug)}) · [Mở ${title}](${origin}/#${slug})

${sections.map(([h,text])=>'## '+h+'\n\n'+text).join('\n\n')}
`);
    files.set(file+'.html',`<!doctype html>
<html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · ${name}</title><meta name="description" content="${escape(desc)}">
<link rel="canonical" href="${url(slug)}">
<link rel="alternate" type="text/markdown" href="/${file}.md">
<link rel="describedby" href="/llms.txt">
<link rel="icon" href="/favicon.svg"><style>${css}</style></head>
<body><main><a href="/"><strong>${name}</strong></a><nav aria-label="Sổ tay">${nav}</nav>
<h1>${title}</h1><p>${escape(desc)}</p><a class="play" href="/#${slug}">Mở ${title} →</a>
${sections.map(([h,text])=>'<section><h2>'+escape(h)+'</h2><p>'+escape(text)+'</p></section>').join('\n')}
<a href="/#huong-dan">Hướng dẫn trong game</a></main></body></html>
`);
  }
  return files;
}
export const discovery={
  name:'public-guides',
  transformIndexHtml(html){
    return html.replace('</head>',`<link rel="canonical" href="${origin}/">
    <link rel="alternate" type="text/markdown" href="/index.md">
    <link rel="describedby" href="/llms.txt">
    <link rel="sitemap" type="application/xml" href="/sitemap.xml">
  </head>`).replace('<div id="root"></div>',`<div id="root"><noscript><h1>${name}</h1><p>${summary}</p><nav>${nav}</nav></noscript></div>`);
  },
  generateBundle(){
    for(const [fileName,source] of documents())this.emitFile({type:'asset',fileName,source});
  },
  configurePreviewServer(server){
    server.middlewares.use((req,res,next)=>{
      const path=req.url.split('?')[0];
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
