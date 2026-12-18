import {Texture,RepeatWrapping} from 'three';
import {decodeCar} from './model.js';

export function carFile(id,lite){
  if(!Number.isInteger(id)||id<0||id>2)throw Error('Unknown Strada model');
  return id+(lite?'-lite':'')+'.car';
}

// Only live consumers own a resource. Defer cleanup through React's immediate
// unmount/remount cycle, but never keep a route's textures after leaving it.
export function resourcePool(load){
  const entries=new Map();
  return key=>{
    let entry=entries.get(key);
    if(!entry){
      const abort=new AbortController();
      entry={abort,count:0,promise:load(key,abort.signal)};
      entries.set(key,entry);
    }
    entry.count++;
    return {promise:entry.promise,release(){
      if(--entry.count)return;
      queueMicrotask(()=>{
        if(entry.count)return;
        entries.delete(key);
        entry.abort.abort();
        entry.promise.then(item=>item.dispose(),()=>{});
      });
    }};
  };
}
export const acquire=resourcePool(async(file,signal)=>{
  const response=await fetch('/strada/'+file,{signal});
  if(!response.ok)throw Error(file+' '+response.status);
  if(file.endsWith('.car')){
    const data=decodeCar(await response.arrayBuffer());
    return {...data,dispose(){data.body.dispose();data.wheel.dispose()}};
  }
  // Packed channels are independent measurements, including alpha.
  const bitmap=await createImageBitmap(await response.blob(),{
    imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'
  });
  const map=new Texture(bitmap);
  map.name=file;
  map.flipY=false;
  map.wrapS=map.wrapT=RepeatWrapping;
  map.anisotropy=2;
  map.needsUpdate=true;
  return {map,dispose(){map.dispose();bitmap.close()}};
});
