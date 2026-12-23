import {houseStyle} from './game/courtyard.js';
import * as T from 'three';
import {staticModel} from './static-model.js';

export function limestone({add,bush},rand,x,z,w,h,base=-4){
   const rock=new T.SphereGeometry(1,32,20);
   const p=rock.attributes.position;
   for(let i=0;i<p.count;i++){
     const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
     const ribs=1+.12*Math.sin(19*a+4*c+b)+.08*Math.sin(14*c+2*b)+.045*Math.sin(35*c-22*a);
     p.setXYZ(i,a*ribs+.15*b,Math.sign(b)*Math.pow(Math.abs(b),.7)*(1+.07*Math.sin(10*c+11*a)),c*ribs);
   }
   rock.computeVertexNormals();
   add(rock,'#64695f',x,base,z,w,h,w*.84);
   for(let i=0;i<(w<14?34:86);i++){
     const angle=rand()*Math.PI*2,b=.38+rand()*.61,r=Math.sqrt(1-b*b);
     const a=r*Math.cos(angle),c=r*Math.sin(angle);
     const k=(.07+rand()*.16)*w;
     bush(i%2?'#284d32':'#47602d',x+w*(a+.15*b),base+h*Math.pow(b,.7),z+c*w*.84,k,k*(.7+rand()));
   }
 }

export function valley(route,sites){
 const {turn,length,width,height,walking}=route;
 const {add,box,bush,finish}=staticModel();
 let seed=172;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const half=width/2;
 const foliage=[],colors=[];
 const leaf=(x,y,z,w,h,angle,color)=>{
   const dx=w*Math.sin(angle),dz=w*Math.cos(angle);
   foliage.push(x-dx,y,z-dz,x+dx,y,z+dz,x+.7*dz,y+h,z-.7*dx);
   for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b);
 };
 const palette=['#254929','#507529','#71933b','#9eab3a','#c0b836'].map(hex=>new T.Color(hex));

 let seed2=970;
 const detail=()=>((seed2=(Math.imul(seed2,1664525)+1013904223)>>>0)/4294967296);

 const post=(color,x,y,z,r,h)=>add(new T.CylinderGeometry(.8,1,1,7),color,x,y,z,r,h,r);
 for(const side of [-1,1]){
   for(let s=-10;s<length+154;s+=32+rand()*31)
   {
     const x=side*(42+rand()*42),w=15+rand()*18,h=24+rand()*43;
     if(sites){
       sites.push({kind:'Karst',x:walking?x:turn(s)+side*Math.max(Math.abs(x),35+1.22*w),y:-4,z:-s,angle:s*.14,scale:[w,h,w]});
       for(let i=0;i<86*4;i++)rand();
     }else limestone({add,bush},rand,x,-s,w,h);
   }
   for(let s=-15;s<length+88;s+=3){
     if((route.incoming&&s<0)||(route.outgoing&&s>length))continue;
     const y=height(s),x=turn(s)+side*(half+.36);
     const slope=Math.atan((height(s+1.5)-height(s-1.5))/3);
     const yaw=-Math.atan((turn(s+1.5)-turn(s-1.5))/3);
     const rail=new T.BoxGeometry(.12,.23,3.05/Math.cos(yaw)).rotateX(slope).rotateY(yaw);
     add(rail,walking?'#86684d':'#b2bcc2',x,y+.62,-s,1,1,1);
     box('#707471',x,y+.26,-s,.13,.98,.15);
     if(s%12===0)box('#f8b438',x,y+.83,-s,.12,.14,.08);
     for(let j=0;j<185;j++){
       const at=s+detail()*3,along=detail()**2;
       const tx=turn(at)+side*(half+.18+along*(walking?4:10));
       const h=.12+detail()*.3;
       const green=palette[walking?Math.floor(detail()*3):2+Math.floor(detail()*3)];
       for(let blade=0;blade<3;blade++)leaf(tx,height(at)-.13,-at,.065,h+.08,blade*2+j,green);
     }
     if(walking)for(let j=0;j<6;j++){
       const at=s+rand()*3;
       bush(j%2?'#4c6c32':'#606354',turn(at)+side*(half+1.13+rand()*2),height(at)-.25,-at,.42+rand(),.38+rand());
     }
     if(s%15===0){
       const tx=x+side*(1.7+rand()*2),h=2+rand()*5;
       if(sites){
         const size=.66+h*.058;
         sites.push({kind:'Tree',x:tx,y,z:-s,angle:s*1.72,scale:[size,size,size]});
         for(let i=0;i<45*3;i++)rand();
       }else{
       post('#604b35',tx,y+h*.35,-s,.16,h*.84);
       for(let j=0;j<45;j++){
         const angle=rand()*6.28,r=rand()*h*.43;
         const px=tx+r*Math.sin(angle),py=y+h-r*.45+rand()*1.3,pz=-s+r*Math.cos(angle),size=.42+rand()*.86;
         bush(['#264529','#57742c','#384e22'][j%3],px,py,pz,size*.78);
         for(let k=0;k<45;k++){
           const theta=detail()*6.283,dy=detail()*2-1,b=size*Math.sqrt(1-dy*dy);
           leaf(px+b*Math.cos(theta),py+dy*size,pz+b*Math.sin(theta),.19,.27,theta+detail(),palette[dy>.45?2:k%2]);
         }
       }
     }
     }
     if(walking)continue;
     if(s%21===0){
       const hx=x+side*(15+rand()*7);
       if(sites){
         const scale=.88+.12*Math.sin(hx);
         sites.push({kind:houseStyle(s/21,side),x:hx,y:y-.1,z:-s,angle:-side*.87+Math.sin(hx)*.42,scale:[scale,scale,scale]});
       }else{
       box('#dfbd8b',hx,1.57,-s,6,3.45,5);
       add(new T.CylinderGeometry(1,1,5.02,3).rotateX(Math.PI/2),'#e6bf8b',hx,3.71,-s,3.55,.92,1);
       for(const j of [-1,1]){
         box('#944837',hx+j*1.68,3.97,-s,3.82,.17,5.84,0,-j*.4);
         box('#395256',hx+j*1.8,1.8,-s+2.53,1,1.3,.08);
         box('#ebd3a5',hx+j*1.8,1.8,-s+2.58,.06,1.3,.05);
         box('#ebd3a5',hx+j*1.8,1.8,-s+2.58,1,.06,.05);
         box('#873b29',hx+j*2.81,1.42,-s+3.38,.15,2.94,.15);
         box('#294246',hx+j*3.02,1.82,-s, .06,1.36,1.72);
       }
       box('#a65835',hx,2.98,-s+3.14,6.4,.14,1.61,.18);
       box('#cab6a7',hx,.04,-s+3.12,6.32,.22,1.58);
       box('#52392d',hx,1.06,-s+2.52,1.4,2.3,.08);
     }
     }
     if(side<0&&s%30===0){
       post('#736c60',x-1.2,3.8,-s,.115,8.1);
       box('#443c33',x-1.2,7.5,-s,2.3,.1,.1);
       if(route.outgoing&&s+30>length)continue;
       for(let j=-1;j<=1;j++){
         const points=Array.from({length:9},(_,i)=>new T.Vector3(turn(s)+side*(half+1.56)+j*.88+(turn(s+30)-turn(s))*i/8,7.56-.72*Math.sin(i*Math.PI/8),-s-i*3.75));
         add(new T.TubeGeometry(new T.CatmullRomCurve3(points),10,.026,4),'#282728',0,0,0,1,1,1);
       }
     }
   }
 }
 if(walking){
   const y=height(length),x=turn(length),z=-length-2;
   box('#988569',x,y-.16,z,7,.34,5);
   for(const side of [-1,1])for(const j of [-1,1])post('#884631',x+side*2.1,y+1.68,z+j*1.6,.13,3.36);
   for(const side of [-1,1])box('#733a27',x+side*1.51,y+3.88,z,3.46,.24,5.2,0,-side*.43);
   box('#d69449',x,y+4.61,z,.27,.31,5.6);
 }
 const leaves=new T.BufferGeometry();
 leaves.setAttribute('position',new T.Float32BufferAttribute(foliage,3));
 leaves.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 leaves.computeVertexNormals();
 const geometry=finish();
 geometry.userData.leaves=leaves;
 return geometry;
}
