import {useEffect,useState} from 'react';
import {acquire} from './assets.js';

export function useAsset(file,fallback){
  const [loaded,setLoaded]=useState(null);
  useEffect(()=>{
    if(!file){setLoaded(null);return}
    let active=true,lease=acquire(file);
    async function read(){
      try{
        let data;
        try{data=await lease.promise}
        catch(error){
          if(!active||!fallback)throw error;
          lease.release();
          lease=acquire(fallback);
          data=await lease.promise;
        }
        if(active)setLoaded({file,data});
      }catch(error){if(active)console.warn('Strada asset',file,error)}
    }
    read();
    return ()=>{active=false;lease.release()};
  },[file,fallback]);
  return loaded?.file===file?loaded.data:null;
}
