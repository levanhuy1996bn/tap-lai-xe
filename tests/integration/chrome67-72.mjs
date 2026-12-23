import {spawn} from 'node:child_process';
import fs from 'node:fs';
const cases='ben-ngoc-shift itinerary skipper captain pilot mall-ops harbor-helm air-ops river-bus deck-lab trip-schedule deck-duty carrier-flight sea-freight air-passenger bay-trip semi hai-minh-city carrier-tour airfields flight-school'.split(' ');
const list=process.argv.length>2?process.argv.slice(2):cases.slice();
const folder='test-results/chrome67-72';
fs.mkdirSync(folder,{recursive:true});
async function worker(){
 while(list.length){
  const name=list.shift();
  if(!cases.includes(name))throw Error('Unknown scenario '+name);
  const out=fs.openSync(folder+'/'+name+'.log','w');
  console.log('START',name);
  const child=spawn(process.execPath,['tests/integration/'+name+'.mjs'],{
   env:{...process.env,USE_GAME_5173:'1',CHROME_CHANNEL:'chrome'},stdio:['ignore',out,out]});
  fs.closeSync(out);
  const status=await new Promise(resolve=>child.once('exit',resolve));
  console.log(status===0?'PASS':'FAIL',name);
  if(status!==0)process.exitCode=1;
 }
}
await Promise.all(Array.from({length:Math.min(3,Number(process.env.CHROME_WORKERS)||2)},worker));
