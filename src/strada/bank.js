import {powerBank} from './sonic-power.js';

export function motorBank(rate,profile){
  const sine=new Float32Array(4096);
  for(let i=0;i<sine.length;i++)sine[i]=Math.sin(2*Math.PI*i/sine.length);
  return {sine,cars:powerBank(rate,profile)};
}
export const levels=[.42,.39,.4,.39,.32];
