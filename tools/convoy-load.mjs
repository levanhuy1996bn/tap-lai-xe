// Local rendering + BroadcastChannel only. No production credentials or room changes.
import {createServer} from 'vite';
import {chromium} from 'playwright';
import {mockConvoy} from '../tests/integration/convoy-fixture.mjs';
import {drivingMs} from '../src/game/poll.js';
const server=await createServer({server:{host:'127.0.0.1',open:false}});
await server.listen();
let browser;
try{
 browser=await chromium.launch({channel:process.env.CHROME_CHANNEL});
 for(const count of [4,8,12]){
  const p=await browser.newPage({viewport:{width:1240,height:850}});
  p.on('pageerror',e=>console.error(e.message));
  await mockConvoy(p);
  await p.addInitScript(n=>{
   const start=Date.now();
   const members=Array.from({length:n},(_,i)=>({id:String(i),name:'Bot '+i,slot:i,vehicle:'xforce',x:7+i*6,z:2,yaw:-Math.PI/2}));
   window.directory=async()=>({data:{counts:{},avoid:[]}});
   window.localRoom=async()=>({data:{room:'test-room',topic:'load',start,me:'0',slot:0,chat:[],ranking:null,
    team:{host:'0',members,region:'coast',weather:'clear'}}});
  },count);
  p.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,180))});
  await p.goto(new URL('/#doan-xe/the-gioi/coast',server.resolvedUrls.local[0]).href);
  await p.waitForTimeout(1500);
  console.log((await p.locator('body').innerText()).slice(0,140));
  await p.getByRole('button',{name:'Vào Ven biển'}).click();
  await p.locator('.convoy-toggle').waitFor();
  await p.waitForTimeout(2000);
  console.log(await p.evaluate(async({count,pose,heartbeat})=>{
   const channel=new BroadcastChannel('load'),net=window.net,car=net.run.car;
   const samples=[],start=performance.now();
   let frames=0,batches=0;
   const timer=setInterval(()=>{
    batches++;
    const clock=performance.now();
    for(let i=1;i<count;i++)channel.postMessage({event:'pose',payload:{id:String(i),clock,
      x:car.x+6*i+Math.sin(clock/1000),z:car.z,yaw:car.yaw,speed:1,steer:0,signal:null}});
   },pose);
   let last=0;
   while(performance.now()-start<8000){
    await new Promise(requestAnimationFrame);
    frames++;
    const t=net.peers.get(String(count-1))?.clock;
    if(t>=start&&t>last){samples.push(performance.now()-t);last=t}
   }
   clearInterval(timer);channel.close();
   if(!samples.length)throw Error('No poses received');
   return {count,fps:Math.round(frames*1000/(performance.now()-start)),batches,observed:samples.length,
    p95FrameMs:Math.round(samples.sort((a,b)=>a-b)[Math.floor(samples.length*.95)]),
    estimatedHourlyMessages:count**2*3600000/pose,estimatedHourlySyncs:count*3600000/heartbeat};
  },{count,...drivingMs}));
  await p.close();
 }
}finally{await browser?.close();await server.close()}
