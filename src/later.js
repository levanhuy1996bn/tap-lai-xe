import {createElement,lazy,Suspense} from 'react';

// Screens and districts the player reaches later. They stay out of the first
// download, then arrive in the background so that opening one never waits.
const queue=[];
let started=false;
export function later(load,name='default'){
  let pending;
  const get=()=>pending??=attempt(load).then(m=>({default:m[name]})).catch(error=>{pending=null;throw error});
  queue.push(get);
  const Part=lazy(get);
  return function Later({fallback=null,...props}){
    return createElement(Suspense,{fallback},createElement(Part,props));
  };
}
// A dropped connection should not leave a permanent hole in the world.
async function attempt(load){
  for(let i=0;;i++){
    try{return await load()}
    catch(error){
      if(i===3)throw error;
      await new Promise(done=>setTimeout(done,700*2**i));
    }
  }
}
export function fetchLater(){
  if(started)return;
  started=true;
  const idle=globalThis.requestIdleCallback??(fn=>setTimeout(fn,120));
  const next=()=>{
    const get=queue.shift();
    if(get)get().catch(()=>{}).finally(()=>idle(next,{timeout:1500}));
  };
  idle(next,{timeout:3000});
}
