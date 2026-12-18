import processor from './processor.js?worker&url';
import {motorBank,levels} from './bank.js';
export async function startMotor(ctx,output,profile,onError){
  await ctx.audioWorklet.addModule(processor);
  if(ctx.state==='closed')return;
  const node=new AudioWorkletNode(ctx,'vdo-sports',{numberOfInputs:0,outputChannelCount:[2],
    processorOptions:motorBank(ctx.sampleRate,profile)});
  const gain=ctx.createGain();
  gain.gain.value=levels[profile];
  node.connect(gain).connect(output);
  node.onprocessorerror=onError;
  const packet=new Float32Array(103);
  packet[10]=packet[19]=1;
  let audible=false;
  return {
    update(frame,cabin){
      if(!frame){
        if(audible)node.port.postMessage(null);
        audible=false;
        return;
      }
      audible=true;
      packet[0]=Math.max(550,Math.min(9000,frame.rpm));
      packet[1]=frame.load;
      packet[2]=frame.load*(frame.gear===0?.32:1);
      packet[3]=Math.min(1.44,frame.speed/65);
      packet[9]=packet[83]=frame.shift;
      packet[13]=Number(frame.gear<0);
      packet[14]=cabin?1:0;
      packet[82]=frame.gear;
      packet[85]=frame.brake;
      node.port.postMessage(packet);
    },
    close(){
      node.port.postMessage('close');
      node.port.close();
      node.disconnect();
      gain.disconnect();
    }
  };
}
