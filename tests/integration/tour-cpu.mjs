// CPU-only measurements, not renderer throughput.
import {cpus,totalmem} from 'node:os';
import {careerRun,initialProfile} from '../../src/game/career.js';
import {walk} from '../../src/game/on-foot.js';
import {harborGeometry} from '../../src/harbor-model.js';
const p={...initialProfile(),vehicle:null,owned:[]};
const restore={...p,driver_life:{parking:{pose:'none',vehicle:null,origin:0},arrival:0}};
const round=n=>+n.toFixed(3);
function bench(name,count,run){
  const samples=[];
  for(let i=0;i<count;i++){
    const start=performance.now();
    run(i);
    samples.push(performance.now()-start);
  }
  samples.sort((a,b)=>a-b);
  console.log({name,count,medianMs:round(samples[Math.floor(count/2)]),p95Ms:round(samples[Math.ceil(count*.95)-1])});
}
console.log(cpus()[0].model,totalmem()/2**30,'GiB',process.version);
let session;
bench('spawn',1,()=>session=careerRun(p));
bench('return',20,()=>session=careerRun(restore));
bench('walk 60 steps',120,i=>{
  const keys=i%2?{throttle:true}:{brake:true};
  for(let j=0;j<60;j++)walk(session.route,session.car,keys,1/60);
});
bench('harbor mesh',30,()=>harborGeometry().dispose());
console.log('peak RSS MiB',round(process.resourceUsage().maxRSS/1024));
