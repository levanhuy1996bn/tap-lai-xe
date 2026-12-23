import {valley,limestone} from './atlas-valley.js';
import {houseStyle} from './game/courtyard.js';
import * as T from 'three';
import {staticModel} from './static-model.js';

// Build one local section in metres, deformed by the same centreline as the vehicle.
export function atlasLand(r){
 const {leg,length,width,turn,height,water,bridge,pass,walking,trail}=r;
 const {box,finish}=staticModel();
 const sea=water||bridge||['port','bay','delta'].includes(r.type);
 const half=width/2;
 const road=walking?trail?'#aa8860':'#d1be9a':bridge?'#555b65':'#47515a';
 const traffic=leg.mode==='road';
 if(water)return null;
 for(let s=-32;s<=length+94;s+=3){
   const z=-s;
   {
     if(!bridge)box('#7ba74c',0,-.59,z,sea?28:260,.95,3.1);
     if(!['cable','air'].includes(leg.mode))box(road,0,-.16,z,width,.31,3.05);
     if(trail)for(let j=0;j<6;j++){
       const i=(s+32)*2+j;
       const color=['#b59c7b','#a78e71','#a99377','#c3ab8b'][i%4];
       box(color,0,.009,z+1.25-j*.5,width-.09,.036,.476);
     }
     if(r.scenic&&!walking)for(const side of [-1,1]){
       for(let j=0;j<4;j++)box(['#869a29','#abbf38','#b5b634','#819724'][(j+Math.floor((s+32)/21))%4],side*(half+5+j*10),-.14,z,9.8,.19,3.03);
     }
     if(traffic&&(s+32)%6===0)box('#ffe78c',0,.009,z,.105,.02,1.7);
     if(leg.mode==='rail')box('#9b785a',0,.025,z,3,.09,.35);
     for(const side of [-1,1]){
       if(leg.mode==='rail')box('#adbbc4',side*.87,.085,z,.11,.15,3.05);
       if(traffic)box('#f9f3e1',side*(half-.23),.02,z,.11,.02,3.05);
       if(!r.scenic&&(bridge||pass||trail)){
         box('#d1dcd6',side*half,.71,z,.12,.17,3.05);
         box('#75847f',side*half,.32,z,.1,.8,.12);
       }
     }
   }

 }
 const ground=finish();
 const positions=ground.attributes.position;
 for(let i=0;i<positions.count;i++){
   let s=-positions.getZ(i);
   if(r.incoming)s=Math.max(0,s);
   if(r.outgoing)s=Math.min(length,s);
   positions.setZ(i,-s);
   if(Math.abs(positions.getX(i))>250)continue;
   positions.setX(i,positions.getX(i)+turn(s));
   positions.setY(i,positions.getY(i)+height(s));
 }
 ground.computeVertexNormals();ground.computeBoundingSphere();
 return ground;
}

export function landmarks(r,night,sites){
 if(r.scenic)return valley(r,sites);
 const {type,leg,length,width,turn,height,water,bridge,pass,trail,cave}=r;
 const {add,box,disk,bush,finish}=staticModel();
 const hills=pass||trail||leg.mode==='cable'||type==='pass'||['forest','karst','cave','bay','falls'].includes(type);
 const town=['town','heritage','port','city','lantern'].includes(type);
 const half=width/2,gold='#ffcc66',tile='#ab4c31';
 const random=(i,k=1)=>Math.abs(Math.sin(i*257.3+k*17.84)*3137)%1;
 const cone=(c,x,y,z,b,h)=>add(new T.ConeGeometry(1,1,10),c,x,y,z,b,h,b);
 const beam=(c,x,y1,z1,y2,z2,w)=>box(c,x,(y1+y2)/2,(z1+z2)/2,w,w,Math.hypot(y2-y1,z2-z1),-Math.atan2(y2-y1,z2-z1));
 if(leg.mode==='cable'){
   const cableY=s=>8.28+14*s/length;
   beam('#31363a',0,cableY(-25),25,cableY(length+60),-length-60,.09);
   for(let s=10;s<=length+22;s+=46){
     const h=cableY(s);
     disk('#586673',3.6,h/2,-s,.3,h+1);
     box('#667482',1.8,h+.38,-s,4.6,.32,.38);
     disk('#202426',0,h+.19,-s,.19,.28,0,Math.PI/2);
   }
 }
 const coast=water&&['pq','cd','rg','sg'].includes(leg.to);
 const islets=water&&(type==='bay'||cave)&&!coast;
 let seed=4932;
 const rng=()=>((seed=(Math.imul(seed,1103515245)+12345)>>>0)/4294967296);
 if(islets){
   for(const side of [-1,1]){
     for(let s=-20;s<length+120;s+=cave?19:36){
       const w=8+rng()*11;
       const x=turn(s)+side*(half+1.6*w+rng()*(cave?6:45)),h=19+rng()*34;
       if(sites)sites.push({kind:'Karst',x,y:-4,z:-s,angle:s*.2,scale:[w,h,w]});
       else limestone({add,bush},rng,x,-s,w,h);
     }
   }
   if(leg.item==='Hòn Trống Mái'){
     const s=length*.61;
     for(const side of [-1,1]){
       const x=turn(s)+18+side*3.7;
       disk('#504a42',x,.26,-s,1.46,3);
       limestone({add,bush},rng,x,-s,2.66,6+side,3);
     }
   }
 }
 if(coast){
   for(let s=-12;s<length+124;s+=32){
     const x=turn(s)+36+rng()*22;
     bush('#d9bf82',x,-2,-s,27,3);
     bush('#4c7640',x+8,-1,-s,21,6+rng()*9);
     for(let k=0;k<7;k++){
       const tx=x-19+rng()*6,z=-s+rng()*18,h=4+rng()*3;
       disk('#6a5235',tx,h/2,z,.13,h);
       for(let j=0;j<7;j++){
         const theta=j*2*Math.PI/7;
         add(new T.SphereGeometry(1,6,4).scale(1.67,.13,.43).rotateZ(-.21).rotateY(theta),'#537a2f',tx+1.15*Math.cos(theta),h,z-1.15*Math.sin(theta),1,1,1);
       }
     }
   }
 }
 if(type==='lantern'){
   for(let s=0;s<length+48;s+=9){
     const mid=turn(s),wide=half+3.2;
     for(const side of [-1,1])disk('#653a23',mid+side*wide,2,-s,.075,4.35);
     box('#573929',mid,4,-s,wide*2,.048,.048);
     for(let i=-Math.floor(wide);i<=Math.floor(wide);i++){
       const y=3.5+.26*Math.cos(i*1.1);
       disk('#61412c',mid+i,(4+y)/2,-s,.018,4-y);
       bush(['#ec4831','#ffae28','#e37369'][(i+30+s)%3],mid+i,y,-s,.23,.31);
       disk('#d9993c',mid+i,y-.38,-s,.037,.19);
     }
   }
 }
 const arch=/Trường Tiền/.test(leg.item);
 const dragon=leg.item==='Cầu Rồng';
 if(bridge&&leg.mode==='road'){
   // River banks and illuminated facades beyond the navigable channel.
   for(const start of [-36,length+14]){
     box('#53655e',0,-3.7,-start,216,2,20);
     for(let i=-8;i<=8;i++)if(Math.abs(i)>1){
       const x=11*i,h=5+random(i,start)*29;
       box('#455868',x,h/2-3,-start,10,h,9);
       for(let j=0;j<h-4;j+=3){
         for(const side of [-1,1])box(night?(random(i,j)>.5?'#ffe3a0':'#80d4f2'):'#567488',x,j,-start+side*4.52,8,.88,.06);
       }
     }
   }
 }
 if(dragon){
   const amber=night?'#ffbc34':'#f7ac20';
   const spine=s=>height(s)+1.1+4.3*Math.sin(Math.PI*s/33)**2;
   for(let s=-8;s<150;s+=2){
     const y=spine(s);
     beam(amber,0,y,-s,spine(s+2),-s-2,.76);
     bush(night&&s%6===0?'#ffe49a':'#f8a82b',0,y,-s,.52,.49);
     cone('#e47c27',0,y+.67,-s,.29,.74);
     if(s%6===0)box('#945623',0,(y+height(s))/2,-s,.16,y-height(s),.16);
   }
   const y=spine(150);
   bush(amber,0,y,-150,1.13,1.08);
   box(amber,0,y-.14,-151.24,1.52,.76,2.24);
   box('#c84c24',0,y-.62,-151.27,1.47,.27,2.25);
   for(const side of [-1,1]){
     bush('#f74528',side*.91,y+.32,-150.55,.23);
     cone(amber,side*.55,y+1.38,-149.74,.35,1.87);
     beam(amber,side*.91,y-.17,-151,y+.18,-153,.09);
   }
 }

 for(let s=-18;s<length+60;s+=6){
   if((r.incoming&&s<5)||(r.outgoing&&s>length-5))continue;
   const z=-s,y=height(s),mid=turn(s);
   if(bridge){
     for(const side of [-1,1]){
       const x=side*(half+.15);
       if(s%30===0)box('#9aa8aa',x,y-3,z,.92,6,2.2);
       if(dragon){
         disk('#556578',x,y+2.35,z,.052,4.7);
         bush('#ffdb91',x,y+4.74,z,.19);
       }else if(leg.item==='Cầu Thê Húc'){
         for(let i=0;i<6;i++){
           const h=height(s+i);
           box('#c3241b',x,h+.55,z-i,.13,1.18,.13);
           beam('#d63822',x,h+1,z-i,height(s+i+1)+1,z-i-1,.16);
         }
       }else if(leg.item==='Chùa Cầu'){
         box('#713826',x,y+1.74,z,.24,3.55,.26);
         box('#733a25',side*.97,y+3.95,z,2.46,.21,6.1,0,-side*.42);
         bush('#eb5435',x-side*.28,y+2.62,z,.24,.37);
       }else if(leg.item==='Cầu Vàng'){
         beam('#e0b64b',x,y+1,z,height(s+6)+1,z-6,.24);
         if(s===18||s===54){
           bush('#878777',x+side*.9,y-3.25,z,3,3.02);
           for(let j=-2;j<=2;j++)bush('#939383',x+side*1.58,y-.62,z+j*.96,.59,2.8-Math.abs(j)*.49);
         }
       }else if(leg.item==='Cầu Long Biên'){
         beam('#885239',x,y+3,z,height(s+6)+3,z-6,.18);
         beam('#884c34',x,y,z,height(s+6)+3,z-6,.14);
         beam('#884c34',x,y+3,z,height(s+6),z-6,.14);
         box('#6d432d',0,y+3,z,width+.45,.17,.2);
       }else if(arch){
         const shape=k=>height(k)+1+4*Math.abs(Math.sin(Math.PI*k/30));
         beam(leg.item==='Cầu Rồng'?gold:'#c17852',x,shape(s),z,shape(s+6),z-6,.44);
         box('#734a30',x,(shape(s)+y)/2,z,.1,shape(s)-y,.1);
       }else if(s%60===0){
         box('#e8dfc1',x,y+5,z,.84,17,1.2);
         for(let j=-5;j<=5;j++)if(j)beam('#fff0c7',x,y+13,z,height(s+j*5),z-j*5,.065);
       }
       bush(gold,x,y+1,z,.14);
     }
     continue;
   }
   if(cave&&r.inside(s)){
     // Join irregular cliff faces above a 4 m high navigable opening.
     for(const side of [-1,1]){
       bush('#545647',mid+side*18,1,z,10,19);
       bush('#687957',mid+side*19,12,z,11,12);
       bush('#626256',mid+side*7.8,11+Math.sin(s)*.4,z,8,7);
     }
     bush('#4b5147',mid,12,z,10,7.2);
     bush('#456640',mid,19,z,11,7);
     for(let i=-4;i<=4;i++){
       const h=1.2+random(i,s)*2;
       cone('#766850',mid+i*1.8,5.2,z,.84,-h);
     }
   }
   for(const side of [-1,1]){
     const n=random(s,side),x=mid+side*(half+5+n*3);
     if(hills&&!islets&&!coast){
       const ocean=leg.mode==='sea'&&!cave;
       if(ocean&&n<.67)continue;
       const k=side*(half+17+n*(ocean?62:19))+mid;
       const h=12+27*random(s,side+9);
       if(leg.to==='kp'){
         for(let i=0;i<6;i++)disk(i%2?'#beb64c':'#8caa39',k+side*i*1.5,y+i*1.4-2,z,12-i*.6,4);
       }else if(side===1||leg.to!=='mp'){
         if(sites){
           sites.push({kind:'Karst',x:k,y:y-5,z,angle:s*.37,scale:[10+n*3,h,10+n*4]});
         }else{
         const rock=water?'#70796b':'#758159';
         bush(rock,k,y-4,z,8+n*4,h);
         for(let j=0;j<4;j++){
           const t=random(s+j,side);
           bush(j%2?'#75806b':'#576c53',k+side*(j-2)*2,y-3,z+j-2,5+t*4,h*(.71+.39*t));
         }
         bush('#456c42',k,y+.72*h-4,z,5+n*2,h*.29);
       }
       }
       if(trail){
         for(let j=0;j<10;j++){
           const at=s+j*.6,t=random(j+s,side);
           const edge=turn(at)+side*(half+.45+t*1.6);
           bush(j%3?'#546643':'#728934',edge,height(at)-.12,-at,.36+t,.35+t*.83);
           if(j%2) bush(j%3?'#777668':'#ada07e',turn(at)+side*(half+.23),height(at),-at,.24+t*.17,.19);
         }
       }else if(!water&&type!=='forest'&&!pass&&leg.mode!=='cable'){
         box('#c9bb49',mid+side*(half+8),y-.085,z,15.6,.14,5.9);
         for(let j=0;j<9;j++)box('#e1cf57',mid+side*(half+1+j*1.33),y+.042,z,.7,.16,5.7);
       }
     }
     if(sites&&(town||leg.item==='Làng tranh Đông Hồ')&&s%12===0){
       const village=leg.item==='Làng tranh Đông Hồ';
       sites.push({kind:houseStyle(s/12,side),x:village?mid+side*7.4:x,y:y-.14,z,angle:-side*Math.PI/2,scale:[1,1,1]});
       if(village)for(const j of [-3,-2,2,3]){
         const a=mid+side*2.61;
         const tz=z+j*1.22;
         for(const end of [-1,1])box('#71452c',a,y+.99,tz+end*.44,.09,2.22,.08);
         box('#71452c',a,y+2.11,tz,.11,.09,1);
         box('#dec790',a,y+1.47,tz,.06,1.21,.84);
         const ink=(tone,dz,dy,w,h)=>add(new T.SphereGeometry(1,10,6),tone,a-side*.041,y+1.47+dy,tz+dz,.009,w,h);
         ink(j%2?'#91432a':'#3d6751',0,-.06,.22,.27);
         ink('#42352a',.17,.17,.12,.11);
         ink('#a43724',.16,.29,.06,.08);
         ink('#42352a',-.23,.1,.14,.07);
       }
       if(type==='lantern'||type==='heritage')for(const k of [-3,3])bush(gold,x-side*3.7,y+2.5,z+k,.24,.37);
     }else if(town&&s%12===0){
       const h=type==='city'?8+n*26:4+n*3;
       const color=['#e6ba68','#edddbb','#cc8065','#ecd490'][Math.floor(4*n)];
       box(color,x,y+h/2-.15,z,6,h,9.8);
       if(type!=='city')for(const f of [-1,1])box(tile,x+f*1.66,y+h+.38,z,3.68,.24,10.45,0,-f*.36);
       for(let j=0;j<h-1.4;j+=2.8){
         for(let v=-3;v<=3;v+=3)box(night?gold:'#2a5259',x-side*3.02,y+j+1.34,z+v,.08,1.69,1.48);
       }
       if(type==='lantern'||type==='heritage'){
         for(let k=-3;k<=3;k+=2)bush(k===1?gold:'#ec4930',x-side*3.56,y+2.5,z+k,.24,.37);
       }
     }
     if(type==='delta'&&water){
       const shore=mid+side*(half+4);
       box('#64873e',shore,-.26,z,8,.84,6.1);
       if(sites&&s%12===0){
         sites.push({kind:houseStyle(s/12,side),x:shore,y:0,z,angle:-side*Math.PI/2,scale:[1,1,1]});
       }else if(s%12===0){
         for(const j of [-1,1])disk('#70432a',shore+j*1.64,.91,z,.13,2.8);
         box('#c89c59',shore,2.44,z,4.6,2.58,4.55);
         box('#445e58',shore-side*2.32,2.6,z,.08,.96,1.58);
         for(const j of [-1,1])box('#9b543b',shore,4.07,z+j*1.33,5.52,.21,2.97,j*.34);
       }
       box('#84452c',x-side*6,.18,z,1.8,.56,5);
       box(side===1?'#e99b4e':'#56afa8',x-side*6,1.35,z,2,.18,3);
       disk('#543924',x-side*6,1.5,z+1.6,.055,3.2);
       bush('#afca42',x-side*6,2.85,z+1.6,.29);
     }
     if(!water&&n>.39&&(!hills||s%18===0)){
       const a=mid+side*(half+1.6);
       if(sites&&type!=='forest'&&!pass&&leg.mode!=='cable'){
         const size=.56+n*.17;
         sites.push({kind:'Tree',x:a,y,z,angle:s*1.43,scale:[size,size,size]});
         continue;
       }
       disk('#795436',a,y+1.6,z,.15,3.4);
       if(type==='forest'||pass||leg.mode==='cable')cone('#225f47',a,y+3,z,1.5,5+n*3);
       else {
         bush('#36774c',a,y+3.68,z,1.26+n,1.67);
         bush('#578c37',a+.6,y+4.49,z+.6,1.16,1.27);
         bush('#509043',a-.5,y+4,z-.81,1.1,1.36);
       }
     }
   }
 }
 if(leg.item==='Đền Đô'||leg.item==='Chùa Dâu'){
   const x=turn(length),z=-length-7;
   for(let i=0;i<3;i++)box('#aa9682',x,.19+i*.21,z,18-1.2*i,.4,10-i*.66);
   for(let i=-3;i<=3;i++){
     disk('#993f28',x+i*2.15,2.45,z+3,.18,3.73);
     box('#4d2519',x+i*2.15,2.32,z+.8,2.1,3,.25);
   }
   for(let i=0;i<2;i++)for(const j of [-1,1]){
     box('#753921',x,4.75+i*1.36,z+j*(2.1-i*.52),17-i*3,.32,4.67-i*1.04,j*.33);
     for(const side of [-1,1])box('#904929',x+side*(8.92-i*1.5),5.02+i*1.36,z+j*(2.1-i*.52),1.14,.26,4.68-i*1.04,j*.33,side*.47);
   }
   if(leg.item==='Chùa Dâu')for(let i=0;i<3;i++){
     const w=4.8-i*.62;
     box('#955b42',x+10,2+i*3.3,z+13,w,3.4,w);
     box('#573027',x+10,3.6+i*3.3,z+13,w+.59,.34,w+.59);
     box('#40271f',x+10,1.8+i*3.3,z+13+w/2,.97,1.8,.13);
   }
 }else if(type==='heritage'||leg.item==='Bái Đính'){
   const z=-length-8;
   for(let i=0;i<9;i++){
     const w=9-i*.66;
     box('#b9512b',0,2+i*2.6,z,w,2.8,w);
     cone('#804525',0,3.7+i*2.6,z,w*.92,2);
     box('#522f24',0,2+i*2.6,z+w/2,.96,1.72,.12);
   }
   disk(gold,0,26,z,.17,5);
 }
 if(type==='falls')for(let i=-6;i<=6;i++)box('#b1e8ee',i,10,-length-3,1,23+Math.sin(i),1.8);
 if(sites?.length){
   // Fully instanced sections still need an empty geometry for the terrain material.
   box('#263327',0,-80,0,.01,.01,.01);
 }
 return finish();
}

// Route stations run along -Z. Sort triangle indices once per leg so the GPU
// can draw a contiguous window without duplicating vertices or splitting meshes.
export function sectionWindow(geometry){
 const pos=geometry?.attributes.position;
 if(!pos||pos.count<3000)return ()=>{};
 const stride=16;
 const source=geometry.index?.array;
 const size=source?.length??pos.count;
 const buckets=new Int32Array(size/3);
 let min=Infinity,max=-Infinity;
 for(let i=0;i<size;i+=3){
   const at=Math.floor(-(pos.getZ(source?.[i]??i)+pos.getZ(source?.[i+1]??i+1)+pos.getZ(source?.[i+2]??i+2))/(3*stride));
   buckets[i/3]=at;
   min=Math.min(min,at);
   max=Math.max(max,at);
 }
 const offsets=new Uint32Array(max-min+2);
 for(const at of buckets)offsets[at-min+1]+=3;
 for(let i=1;i<offsets.length;i++)offsets[i]+=offsets[i-1];
 const cursor=offsets.slice(),indices=new Uint32Array(size);
 for(let i=0;i<size;i+=3){
   const k=buckets[i/3]-min,j=cursor[k];
   indices[j]=source?.[i]??i;
   indices[j+1]=source?.[i+1]??i+1;
   indices[j+2]=source?.[i+2]??i+2;
   cursor[k]+=3;
 }
 geometry.setIndex(new T.BufferAttribute(indices,1));
 const offset=at=>offsets[Math.min(offsets.length-1,Math.max(0,Math.floor(at/stride)-min))];
 return (station,far,speed=0)=>{
   const first=offset(station-40);
   const end=offset(station+far+stride*2+speed*.6);
   geometry.setDrawRange(first,end-first);
 };
}
