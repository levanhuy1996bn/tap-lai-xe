import {personal} from './cloud.js';

export const prizes={
 strike:['Cúp bowling','#f8c45d'],eight:['Bi số 8','#27323b'],
 honey:['Gấu mật ong','#f2af57'],berry:['Gấu dâu','#ff8da0'],mint:['Gấu bạc hà','#60d7b1']
};
export const bears=['honey','berry','mint'];
export const pockets=[[26,26],[270,21],[514,26],[26,244],[270,249],[514,244]];
export function award(id,store=localStorage){
  if(!Object.hasOwn(prizes,id))throw Error('Unknown prize');
  const key=personal('vdo:souvenirs');
  const book=JSON.parse(store.getItem(key)??'{}');
  if(book[id]===true)return false;
  store.setItem(key,JSON.stringify({...book,[id]:true}));
  return true;
}
const ball=(x,y,r=11)=>({x,y,r,vx:0,vy:0});
export function round(kind){
  const pins=[];
  for(let i=0;i<4;i++)for(let j=0;j<=i;j++)pins.push(ball(360+34*i,135+(j-i/2)*34,12));
  return {kind,shots:0,moving:false,done:false,aim:kind==='bowling'?6:0,power:75,clock:0,claw:270,
    balls:kind==='pool'?[ball(114,135),ball(270,135),ball(384,62),ball(384,208)]:[ball(72,135,19),...pins]};
}
export function launch(s){
  if(s.done||s.moving)return;
  s.moving=true;
  s.shots++;
  s.elapsed=0;
  s.message='';
  if(s.kind==='claw'){
    s.hit=bears.find((_,i)=>Math.abs(s.claw-110-160*i)<=26);
    return;
  }
  const b=s.balls[0],angle=s.aim*Math.PI/180;
  const speed=230+s.power*5;
  b.vx=speed*Math.cos(angle);
  b.vy=speed*Math.sin(angle);
}
function collide(a,b,pins){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  if(!d||d>=a.r+b.r)return;
  const nx=dx/d,ny=dy/d,overlap=(a.r+b.r-d)/2;
  a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
  const v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
  if(v<=0)return;
  const ma=pins&&a.r===19?5:1,impulse=1.88*v/(1+1/ma);
  a.vx-=impulse*nx/ma;a.vy-=impulse*ny/ma;
  b.vx+=impulse*nx;b.vy+=impulse*ny;
  if(pins&&v>40){if(a.r===12)a.down=true;b.down=true}
}
export const score=s=>s.balls.slice(1).filter(b=>b.down||b.out).length;
export function tick(s,dt){
  if(s.done)return;
  if(s.kind==='claw'&&!s.moving){
    s.clock+=dt;
    s.claw=270+207*Math.sin(s.clock*1.65);
    return;
  }
  if(!s.moving)return;
  s.elapsed+=dt;
  if(s.kind==='claw'){
    if(s.elapsed>=2.2){
      s.moving=false;s.done=!!s.hit||s.shots===3;
      s.message=s.hit?'Gắp thành công!':'Trượt rồi. Canh tâm gấu để gắp.';
      return s.hit;
    }
    return;
  }
  const pins=s.kind==='bowling';
  const [cue,...others]=s.balls;
  for(const b of s.balls){
    if(b.out)continue;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(pins){
      if(b.x>510||b.y<37||b.y>233||b.x<20){b.out=true;continue}
    }else{
      if(pockets.some(([x,y])=>Math.hypot(b.x-x,b.y-y)<19)){b.out=true;continue}
      for(const [axis,size] of [['x',540],['y',270]]){
        const edge=21+b.r;
        if(b[axis]<edge||b[axis]>size-edge){
          b[axis]=Math.max(edge,Math.min(size-edge,b[axis]));
          b['v'+axis]*=-.84;
        }
      }
    }
    const speed=Math.hypot(b.vx,b.vy);
    if(speed){
      const drag=Math.max(0,1-(pins?210:155)*dt/speed);
      b.vx*=drag;b.vy*=drag;
    }
  }
  const live=s.balls.filter(b=>!b.out);
  for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++)collide(live[i],live[j],pins);
  if(live.some(b=>Math.hypot(b.vx,b.vy)>1)&&s.elapsed<7)return;
  s.moving=false;
  const n=score(s);
  if(pins){
    s.done=n===10||s.shots>=2;
    s.message=n===10?(s.shots===1?'Strike!':'Spare!'):'Đã đổ '+n+'/10 ky.';
    Object.assign(cue,ball(72,135,19),{out:false});
    for(const b of others)if(b.down)b.out=true;
    if(n===10)return 'strike';
  }else{
    if(cue.out){
      const y=[135,80,190,48,222].find(y=>others.every(b=>b.out||Math.hypot(b.x-114,b.y-y)>23));
      Object.assign(cue,ball(114,y),{out:false});
      s.message='Bi cái vào lỗ, đã đặt lại.';
    }
    s.done=n===3||s.shots>=10;
    if(n===3){s.message='Đã dọn bàn!';return 'eight'}
  }
}
