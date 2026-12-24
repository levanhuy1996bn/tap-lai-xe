import * as T from 'three';
import {riverX,gorgeX} from './game/pass-profiles.js';

// Local +X runs across the road, -Z runs towards the destination.
export function heritage(r,{box,bush,beam,add,height,low,free}){
  const stone='#64716a',gold='#efb647',jade='#294d41',timber='#71372a';
  const prism=(x,y,z,radius,h,paint,n=8)=>add(new T.CylinderGeometry(.94,1,1,n),paint,x,y,z,radius,h,radius);
  function roof(x,y,z,w,d,tint){
    const g=new T.PlaneGeometry(1,1,low?8:20,6),v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const u=v.getX(i)*2,t=v.getY(i)*2;
      v.setXYZ(i,w*u,(1-Math.abs(t))*d*.48+.24*d*u**6*t*t,t*d);
    }
    g.computeVertexNormals();add(g,tint,x,y,z,1,1,1);
    box(gold,x,y+.48*d,z,w*2,.12,.16);
    if(!low)for(const s of [-1,1])for(let i=-9;i<=9;i++){
      const u=i/9;
      beam([x+u*w,y+.49*d,z],[x+u*w,y+.24*d*u**6,z+s*d],.055,'#817562');
    }
  }
  if(r.pass){
    const {stop}=r.pass;
    const base=height(7,stop);
    for(let i=-11;i<=11;i++){
      box('#837f75',7,height(7,stop+i)-.09,-stop-i,6.8,.28,1.05);
    }
    for(let j=-5;j<=5;j++)box('#eee5bf',9.8,height(7,stop-j*2)+.075,-stop+j*2,.12,.035,1.1);
    for(let f=-28;f<92;f+=3){
      const y=height(11,f);
      box(stone,11,y+.48,-f,.17,1.08,.17);
      box('#ffd27a',11,y+.93,-f,.19,.11,.2);
      for(const h of [.38,.8])beam([11,y+h,-f],[11,height(11,f+3)+h,-f-3],.14,'#b8c2bf');
    }
    for(const side of [-1,1])box(timber,9+side*1.3,base+1.32,-stop-8,.17,2.67,.17);
    roof(9,base+2.52,-stop-8,2.1,1.23,jade);
    const canyon=r.id==='mp';
    for(let j=0;j<30;j++){
      const f=-100+j*9,x=canyon?gorgeX(f)+23:55+8*Math.cos(j),y=height(x,f);
      if(!free(x,f,19)||canyon&&f< -52)continue;
      const h=(canyon?29:16)+9*Math.sin(j*.53)+6*Math.sin(j*2.52);
      const g=new T.CylinderGeometry(.48,1,1,low?7:15,low?3:10),v=g.attributes.position;
      for(let i=0;i<v.count;i++){
        const a=v.getX(i),b=v.getZ(i),k=.97+.12*Math.sin(a*21+b*13+j)+.05*Math.sin(v.getY(i)*30);
        v.setXYZ(i,a*k,v.getY(i)+.036*Math.sin(17*a+j),b*k);
      }
      g.computeVertexNormals();
      add(g,canyon?['#53615d','#43575a','#737665'][j%3]:jade,x,y+h/2-12,-f,15,h+24,12);
      for(let n=0;n<(low?2:8);n++)bush(n%2?'#436338':'#2a513d',x+Math.cos(n*2.3)*5,y+h+Math.sin(n*4),-f+Math.sin(n)*5,3.4,2.7);
    }
    if(canyon){
      for(let f=-53;f<130;f+=4){
        const x=gorgeX(f),y=height(x,f);
        for(const s of [-1,1])bush('#515d55',x+17*s,y-17,-f,5,8);
      }
    }
  }
  if(r.id==='nb'){
    const {x,f}=r.solids[0],y=height(x,f);
    for(let i=0;i<14;i++){
      const a=x+11+i*1.3;
      if(!free(a,f,1))break;
      box('#bfad91',a,height(a,f)+.04,-f,1.27,.12,4.2);
    }
    for(const side of [-1,1])for(let n=0;n<7;n++){
      const a=x+10+n*1.9,b=f+side*5;
      if(!free(a,b,2))continue;
      const h=height(a,b);
      bush('#306036',a,h+.48,-b,1.24,.86);
      if(!low)for(let i=0;i<4;i++)bush(i%2?'#efb34e':'#c63d46',a+Math.sin(i*2)*.75,h+1.12,-b+Math.cos(i*2)*.52,.24);
    }
    for(let i=0;i<13;i++){
      const w=3.65-i*.131,h=y+1.8+i*2.28;
      prism(x,h,-f,w,2.34,'#bc6641');
      prism(x,h+1.09,-f,w+.69,.28,stone);
      add(new T.CylinderGeometry(.69,1,1,8),jade,x,h+1.42,-f,w+.84,.57,w+.84);
      if(!low)for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        prism(x+w*Math.sin(a),h,-f+w*Math.cos(a),.165,1.86,gold);
        prism(x+w*.94*Math.sin(a+.393),h,-f+w*.94*Math.cos(a+.393),.32,1.27,'#412d27');
      }
    }
    add(new T.ConeGeometry(1,1,8),gold,x,y+33,-f,1.42,4.1,1.42);
    for(const side of [-1,1]){
      box(timber,x+side*7,y+1.5,-f,5,3,7);
      roof(x+side*7,y+3,-f,3.5,4.1,'#455744');
    }
    for(let j=0;j<30;j++)box(j%2?'#aa7047':'#97613b',9+j*.5,height(11,6),-6,.48,.14,3);
    for(let i=0;i<8;i++)for(const s of [-1,1])prism(9+i*2,height(11,6),-6+s*1.5,.095,1.8,timber);
    // Hollow vault, with no opaque end caps. Its axis follows the boat spline.
    const g=new T.PlaneGeometry(1,1,low?14:36,low?10:32),v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const a=(v.getX(i)+.5)*Math.PI,t=v.getY(i)+.5,f=49+t*31;
      const rad=8+.42*Math.sin(9*a+31*t)+.34*Math.sin(17*a-11*t);
      v.setXYZ(i,riverX(f)+Math.cos(a)*rad,height(riverX(f),f)-2+Math.sin(a)*rad,-f);
    }
    g.computeVertexNormals();add(g,'#564f43',0,0,0,1,1,1);
    for(let i=0;i<17;i++){
      const f=50+i*1.8,x=riverX(f),y=height(x,f);
      for(const s of [-1,1]){
        bush(stone,x+s*12,y+4,-f,5.4,10+3*Math.sin(i*.8));
        bush(jade,x+s*10,y+13+3*Math.sin(i*.8),-f,4.4,3.6);
      }
      bush('#566056',x,y+11,-f,10,4.2);
      bush('#385e3a',x+Math.cos(i)*5,y+15,-f,6,3);
      if(!low)add(new T.ConeGeometry(1,1,7), '#978671',x+Math.sin(i*4)*3,y+5.4,-f,.61,2.2,.61,Math.PI);
    }
  }
  if(r.id==='ha'){
    const {x,f}=r.solids[0],y=height(x,f);
    box(stone,x,y-.38,-f,20,.8,6);
    for(let i=-24;i<=24;i++)box(i%2?'#825435':'#986a44',x+i*.405,y+.06,-f,.39,.08,5.2);
    for(const s of [-1,1]){
      for(let i=0;i<4;i++)prism(x+s*6,y-1,-f-2.4+i*1.6,.46,2.1,stone);
      for(let j=0;j<6;j++){
        const a=x+s*13,b=f+12+j*9;
        if(!r.solids.some(l=>l.x===a&&l.f===b))continue;
        box(j%2?'#e0ab56':'#e5c786',a,height(a,b)+2,-b,7,4.1,8);
        roof(a,height(a,b)+4,-b,4,4.4,'#784737');
        for(const k of [-1,0,1])box(timber,a+k*1.9,height(a,b)+1.62,4.1-b,1.38,3.1,.14);
      }
    }
    for(let i=-5;i<=5;i++)for(const s of [-1,1]){
      box(timber,x+i*1.92,y+1.95,-f+s*2.6,.19,3.9,.19);
      if(!low)bush('#d74a21',x+i*1.92,y+3.15,-f+s*2.94,.29,.42);
    }
    for(const s of [-1,1])box('#944026',x,y+.56,-f+s*2.6,20,.9,.14);
    roof(x,y+3.8,-f,10.5,3.5,'#544c42');
    roof(x,y+5.35,-f,3.4,2.4,'#744330');
  }
  if(r.id==='dn'){
    const x=r.road.width+.32;
    for(let i=0;i<43;i++){
      const at=f=>[x,height(x,f)+4+2.9*Math.sin((f-10)*Math.PI/28),-f];
      const f=10+i*2;
      beam(at(f),at(f+2),1.13,gold);
      const [,y,z]=at(f);
      if(!low)for(const s of [-1,1])box('#c47716',x+s*.57,y,z,.055,.79,.23);
    }
    const y=height(x,10)+4;
    bush(gold,x,y,-9,1.62,1.49);
    box(gold,x,y-.29,-7.5,2.4,.72,2.7);
    for(const s of [-1,1]){
      bush('#ab3a1f',x+s*.85,y+.38,-7.82,.29);
      beam([x+s*.6,y+.74,-9],[x+s*1.5,y+2.4,-11],.23,gold);
    }
  }
}
