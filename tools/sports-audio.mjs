// Render a repeatable acceleration, torque cut and coast for listening and timing.
import {writeFileSync,mkdirSync} from 'node:fs';
import {PowerUnit} from '../src/strada/sonic-power.js';
import {motorBank,levels} from '../src/strada/bank.js';
import {SPORTS_CARS} from '../src/vehicles.js';
const rate=48000,frames=rate*6,block=128;
const dir='test-results/phase-51';
mkdirSync(dir,{recursive:true});
for(const {id,sports,redline} of SPORTS_CARS){
  const unit=new PowerUnit(rate,motorBank(rate,sports));
  const x=new Float32Array(103),d=x.slice(),left=new Float32Array(block),right=left.slice();
  const wav=Buffer.alloc(44+frames*4);
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);
  wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);
  wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write('data',36);
  wav.writeUInt32LE(frames*4,40);
  let elapsed=0,peak=0;
  x[19]=1;x[0]=850;
  for(let i=0;i<frames;i+=block){
    const t=i/rate;
    const rpm=t<.6?850:t<2.9?850+(redline-960)*(t-.6)/2.3:
      t<4.4?redline*(.61+.24*(t-2.9)):850+(redline-850)*Math.exp(-2.6*(t-4.4));
    d[0]=(rpm-x[0])/(rate*.045);
    x[1]=x[2]=Math.min(1,Math.max(0,(t-.6)*10),Math.max(0,(4.4-t)*10));
    x[3]=Math.min(.52,Math.max(0,t-.6)*.14);
    x[9]=x[83]=Math.max(0,1-Math.abs(t-2.9)*8);
    x[10]=Math.min(1,t*10,(6-t)*4);
    x[82]=t<2.9?1:2;
    const start=performance.now();
    unit.process(left,right,x,d);
    elapsed+=performance.now()-start;
    x[0]+=block*d[0];
    for(let j=0;j<block;j++){
      const l=left[j]*levels[sports],r=right[j]*levels[sports];
      peak=Math.max(peak,Math.abs(l),Math.abs(r));
      wav.writeInt16LE(Math.round(32767*l),44+(i+j)*4);
      wav.writeInt16LE(Math.round(32767*r),46+(i+j)*4);
    }
  }
  writeFileSync(dir+'/'+id+'.wav',wav);
  console.log(id,'6s DSP ms',Math.round(elapsed),'peak',peak.toFixed(3));
}
