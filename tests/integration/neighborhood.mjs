import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5226,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:320,height:640},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(8000);
  await p.goto(server.resolvedUrls.local[0]);
  await p.evaluate(async()=>{
    const {default:React}=await import('/node_modules/.vite/deps/react.js');
    const {default:{createRoot}}=await import('/node_modules/.vite/deps/react-dom_client.js');
    const {default:Menu}=await import('/src/city-menu.jsx');
    await import('/src/interior.css');
    const dialog=document.body.appendChild(document.createElement('dialog'));
    dialog.className='visit-room';
    dialog.showModal();
    const root=createRoot(dialog);
    window.renderMenu=kind=>root.render(React.createElement(Menu,{
      action:{site:{label:'Hoa Nắng'},kind,open:true,fair:kind==='market'},
      car:{datClock:0,datStartedAt:Date.UTC(2026,11,19,1)},close:()=>dialog.close()
    }));
    window.renderMenu('pairs');
  });
  const cards=p.locator('.play-pairs button');
  await cards.first().tap();
  await cards.nth(1).tap();
  await p.getByText(/1 lượt/).waitFor();
  for(const [width,height] of [[320,640],[640,320]]){
    await p.setViewportSize({width,height});
    assert(await p.locator('dialog[open].visit-room').evaluate(e=>e.scrollWidth<=e.clientWidth));
  }
  await p.evaluate(()=>window.renderMenu('market'));
  await p.getByText('Chợ cuối tuần · Hoa Nắng').waitFor();
  assert.equal(await p.getByText(/Gọi thử ·/).count(),4);
  assert.deepEqual(errors,[]);
  console.log('Neighborhood UI passed');
}finally{
  await browser?.close();
  await server.close();
}
