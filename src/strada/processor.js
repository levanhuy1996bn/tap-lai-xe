import {PowerUnit} from './sonic-power.js';

// Only the channels consumed by Strada PowerUnit are interpolated.
const channels=[0,1,2,3,9,10,13,14,19,33,34,102];
class SportsMotor extends AudioWorkletProcessor{
  constructor({processorOptions}){
    super();
    this.unit=new PowerUnit(sampleRate,processorOptions);
    this.state=new Float32Array(103);
    this.delta=new Float32Array(103);
    this.state[19]=1;
    this.port.onmessage=({data})=>{
      if(data==='close'){this.closed=true;return}
      if(data){
        if(!this.target&&!this.state[10])this.state[0]=data[0];
        this.state[82]=data[82];
        this.state[83]=data[83];
        this.state[85]=data[85];
      }
      this.target=data;
    };
  }
  process(_,outputs){
    if(this.closed)return false;
    const out=outputs[0],x=this.state,d=this.delta,t=this.target;
    if(!t&&!x[10])return true;
    const n=out[0].length;
    for(let k=0;k<channels.length;k++){
      const j=channels[k];
      const goal=t?t[j]:j===10?0:x[j];
      d[j]=(goal-x[j])/Math.max(n,sampleRate*(j===0?.047:j===14?.075:.019));
    }
    this.unit.process(out[0],out[1],x,d);
    for(let k=0;k<channels.length;k++){
      const j=channels[k];
      x[j]+=n*d[j];
    }
    if(!t&&x[10]<.0001){x[10]=0;this.unit.quiet()}
    return true;
  }
}
registerProcessor('vdo-sports',SportsMotor);
