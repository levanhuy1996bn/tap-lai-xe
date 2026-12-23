import {writeFileSync} from 'node:fs';
// Observe the signal sent to the destination without replacing the audible path.
export async function watchChime(page){
 await page.addInitScript(()=>{
   window.chimes=[];
   const connect=GainNode.prototype.connect;
   GainNode.prototype.connect=function(dest,...args){
     const result=connect.call(this,dest,...args);
     if(dest===this.context.destination){
       const samples=[];
       const recorder=this.context.createScriptProcessor(1024,1,1);
       recorder.onaudioprocess=e=>{
         if(samples.length<this.context.sampleRate*.5)samples.push(...e.inputBuffer.getChannelData(0));
       };
       connect.call(this,recorder);
       recorder.connect(dest);
       const meter=this.context.createAnalyser();
       meter.fftSize=2048;
       meter.smoothingTimeConstant=0;
       connect.call(this,meter);
       const data=new Float32Array(meter.frequencyBinCount);
       const timer=setInterval(()=>{
         meter.getFloatFrequencyData(data);
         const peak=Math.max(...data);
         const hz=data.indexOf(peak)*meter.context.sampleRate/meter.fftSize;
         if(peak>-65&&Math.abs(hz-880)<25){
           window.chimes.push({hz,peak,samples,rate:this.context.sampleRate});
           clearInterval(timer);
         }
       },10);
       setTimeout(()=>clearInterval(timer),1200);
     }
     return result;
   };
 });
}
export async function verifyChime(page){
 const toggle=label=>page.getByRole('button',{name:label+' chuông báo trạm'});
 await page.locator('.coach-announcement [role=status], .river-trip [role=status]').filter({hasText:/Chờ xuất bến|kế tiếp|Đã đến/}).waitFor();
 await toggle('Tắt').click();
 await toggle('Bật').waitFor();
 await page.evaluate(()=>{window.chimes=[]});
 await toggle('Bật').click();
 await page.waitForFunction(()=>window.chimes.length>0,null,{timeout:5000});
 await page.waitForTimeout(540);
 const {hz,peak,samples,rate}=await page.evaluate(()=>window.chimes[0]);
 if(!samples.some(x=>Math.abs(x)>.01))throw Error('Silent chime');
 const file=page.url().includes('trip-schedule')?'coach':'river';
 writeFileSync('test-results/'+file+'-chime.json',JSON.stringify({rate,samples}));
 console.log('Chime',hz,peak,rate,samples.length);
}
