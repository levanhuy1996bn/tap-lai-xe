import {chromium} from 'playwright';
import {readFile,mkdir} from 'node:fs/promises';
import {pages,name} from '../src/game/routes.js';

const scenes={
  sanh:'phase-48/dawn48','nghe-nghiep':'tram-xang/tram','kham-pha':'phase-48/sun48',
  'doan-xe':'phase-48/towsun48','truong-lai':'sa-hinh/so-do-11-bai',
  'ly-thuyet':'sa-hinh/ban-do-du-kien-mieu-nha','lai-tu-do':'sa-hinh/so-do-11-bai',
  gara:'ngoai-thanh/xe-3d','xem-xe':'ngoai-thanh/xe-giao-hang',
  'cong-dong':'phase-47/voi','huong-dan':'phase-48/rain48',
  'so-tay-truong-lai':'sa-hinh/so-do-11-bai','so-tay-kham-pha':'phase-48/dust48',
  'so-tay-nghe-nghiep':'phase-46/gat-lua','so-tay-gara':'phase-47/quet','so-tay-doan-xe':'phase-49/rescue49'
};
await mkdir('public/og',{recursive:true});
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
try{
  const page=await browser.newPage({viewport:{width:1200,height:630}});
  for(const [key,path] of Object.entries(scenes)){
    const slug=key.replace(/^so-tay-/,'');
    const title=slug==='sanh'?'Lái xe 3D ở Việt Nam':pages[slug][0];
    const src=(await readFile('docs/'+path+'.png')).toString('base64');
    await page.setContent(`<html lang="vi"><meta charset="utf-8"><style>
      body{margin:0;color:white;background:#072f2b;font:700 28px Arial}
      img{position:absolute;width:100%;height:100%;object-fit:cover;object-position:center}
      main{position:relative;height:100%;background:linear-gradient(90deg,#052e2b 0%,#052e2be8 22%,#052e2b00 78%)}
      header,footer,h1{position:absolute;left:68px;margin:0}
      header{top:74px}header:before{content:'';display:inline-block;background:#ffc94d;width:42px;height:21px;transform:skew(-25deg);margin-right:19px}
      h1{top:50%;transform:translateY(-50%);width:545px;font-size:88px;line-height:1.06;letter-spacing:-3px;text-wrap:balance;text-shadow:0 3px 14px #042f2c66}
      footer{bottom:76px;color:#ffcf5a;font-size:24px;letter-spacing:2px}
    </style><img src="data:image/png;base64,${src}"><main><header>${name}</header>
      <h1>${title}</h1><footer>${key===slug?'GAME LÁI XE 3D':'SỔ TAY TÀI XẾ'}</footer></main></html>`);
    await page.screenshot({type:'jpeg',quality:88,path:'public/og/'+key+'.jpg'});
  }
}finally{await browser.close()}
