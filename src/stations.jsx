import React,{useEffect,useMemo} from 'react';
import {BufferGeometry,CanvasTexture,Float32BufferAttribute,SRGBColorSpace} from 'three';
import {sanctuaries} from './game/sanctuary.js';

const numerals='I II III IV V VI VII VIII IX X XI XII XIII XIV'.split(' ');
const captions=['Chúa chịu xét xử','Chúa vác thánh giá','Chúa ngã lần thứ nhất','Chúa gặp Đức Mẹ',
  'Ông Simon vác đỡ','Bà Vêrônica lau mặt Chúa','Chúa ngã lần thứ hai','Chúa gặp các phụ nữ',
  'Chúa ngã lần thứ ba','Chúa bị lột áo','Chúa chịu đóng đinh','Chúa chết trên thánh giá',
  'Hạ xác Chúa','An táng Chúa'];
const gold='#e9ba6c',dark='#39222a',pale='#fff0c8',red='#99352c',blue='#315378';
function panel(c,n,paint){
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function disc(color,x,y,r){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function shape(color,...pts){
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fill();
  }
  function cross(x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    rect(dark,-6,-78,12,168);rect(dark,-55,-39,110,11);c.restore();
  }
  function figure(x,y,color,halo=false,bend=0){
    c.save();c.translate(x,y);c.rotate(bend);
    if(halo)disc(pale,0,-82,22);
    shape(color,-12,-68,10,-68,24,0,-26,0);
    shape('#ffffff38',-9,-66,4,-46,-10,-2,-21,-2);
    disc(dark,0,-80,13);disc('#ce905c',3,-79,9);
    shape(color,-8,-60,26,-44,24,-34,-9,-43);
    c.restore();
  }
  rect(dark,0,0,256,320);rect(gold,5,5,246,310);rect(paint,10,10,236,300);
  c.save();c.beginPath();c.arc(128,141,104,Math.PI,2*Math.PI);c.lineTo(232,249);c.lineTo(24,249);c.clip();
  const sky=c.createLinearGradient(0,36,0,230);
  sky.addColorStop(0,'#b96644');sky.addColorStop(1,'#ffe3a3');
  rect(sky,0,0,256,260);disc('#ffe4a1',132,126,62);
  shape('#b17a56',0,216,73,155,137,200,213,132,256,173,256,260,0,260);
  shape('#754434',0,244,149,199,256,234,256,260,0,260);
  if(n===12){
    cross(127,147,0);figure(64,239,blue);figure(192,241,red);
    disc(gold,127,115,16);disc(dark,127,115,9);
    shape('#d79b67',80,109,125,122,173,109,140,131,131,206,121,206,116,131);
    rect(pale,114,152,26,17);
  }else if(n>=11){
    if(n===13)cross(100,146,0);
    if(n===11)cross(120,197,Math.PI/2);
    if(n===14){disc(dark,169,162,63);rect('#9c6546',40,217,181,32)}
    figure(65,218,n===11?dark:blue,false,.4);
    figure(179,210,n===13?red:dark,false,-.28);
    figure(165,207,pale,true,-1.43);
  }else{
    const fall=[3,7,9].includes(n);
    if(n===5||n===7)figure(61,221,dark,false,.16);
    if(n>1&&n<10)cross(111,157,fall?-1.07:-.68);
    if(n===8||n===9)figure(211,232,blue,false,-.08);
    if([1,4,6,8,10].includes(n))figure(177,224,n===4?blue:dark,false,-.14);
    if(n===1){rect(dark,134,181,90,51);rect(gold,130,178,98,8)}
    figure(fall?83:92,232,red,true,fall?1.05:.2);
    if(n===6)rect(pale,129,139,33,43);
    if(n===10)shape(pale,108,150,169,173,142,231,97,209);
  }
  c.restore();
  c.fillStyle=pale;c.textAlign='center';c.font='bold 18px sans-serif';
  c.fillText(captions[n-1],128,285,220);
  disc(dark,128,34,23);c.fillStyle=gold;c.font='bold 19px serif';c.fillText(numerals[n-1],128,41);
}

// One texture and a single draw for all fourteen framed illustrations.
function makeStations(site){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=1280;
  const c=canvas.getContext('2d'),positions=[],uv=[],indices=[];
  const depths=[-2.9,-4.95,-7.32,-10.42,-12.12,-14.88,-18.02];
  for(let i=0;i<14;i++){
    const col=i%4,row=i>>2;
    c.save();c.translate(col*256,row*320);panel(c,i+1,sanctuaries[site.id][0]);c.restore();
    const side=i<7?-1:1,x=side*(site.width-.476),z=depths[i<7?6-i:i-7];
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      positions.push(x,1.54+1.24*v,z+side*(u-.5)*.99);
      uv.push((col+.01+.98*u)/4,1-(row+.99-.98*v)/4);
    }
    const a=4*i;
    indices.push(a,a+1,a+2,a,a+2,a+3);
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));geometry.setIndex(indices);
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  return {geometry,map};
}
export default function Stations({site}){
  const {geometry,map}=useMemo(()=>makeStations(site),[site]);
  useEffect(()=>()=>{geometry.dispose();map.dispose()},[geometry,map]);
  return <mesh geometry={geometry}><meshBasicMaterial map={map} toneMapped={false}/></mesh>;
}
