import React,{useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {travelAlbum} from './game/travel-album.js';

export function Snapshot({request}){
  useFrame(({gl,camera,scene})=>{
    if(!request.current)return;
    const resolve=request.current;
    request.current=null;
    gl.render(scene,camera);
    gl.domElement.toBlob(resolve,'image/jpeg',.93);
  });
  return null;
}
export function CityPhoto({request,owner,city,place}){
  const [status,set]=useState('');
  async function take(){
    set('Đang lưu…');
    try{
      const image=await new Promise(resolve=>{request.current=resolve});
      if(!image?.size)throw Error('empty');
      await travelAlbum(owner,'add',{city,place,date:Date.now(),image});
      set('Đã lưu ảnh · '+city);
    }catch(e){set(e.message==='full'?'Album đầy':'Không lưu được ảnh')}
  }
  return <><button disabled={status==='Đang lưu…'} onClick={take}>Chụp ảnh · {city}</button>{status&&<small>{status}</small>}</>;
}
