import {DAT_KERB_HEIGHT,DAT_SIDEWALK_WIDTH} from '../dat-streets.js';

const low=.035;
export function smoothJoin(t){
  const u=Math.max(0,Math.min(1,t));
  return u*u*(3-2*u);
}

// Keep the carriageway unchanged. The last 1.6 m of the approach
// blends into the parking slab. Index the small patches by world cell.
export function parkingSurface(base,places){
  const bins=new Map();
  const cell=n=>Math.floor(n/16);
  for(const p of places){
    if(p.kind!=='lot')continue;
    const patch={...p,c:Math.cos(p.angle),s:Math.sin(p.angle),level:base(p.x,p.z)};
    for(let i=cell(p.x-8);i<=cell(p.x+8);i++){
      if(!bins.has(i))bins.set(i,new Map());
      const row=bins.get(i);
      for(let j=cell(p.z-8);j<=cell(p.z+8);j++){
        if(!row.has(j))row.set(j,[]);
        row.get(j).push(patch);
      }
    }
  }
  return (x,z)=>{
    const y=base(x,z);
    const patches=bins.get(cell(x))?.get(cell(z));
    if(!patches)return y;
    for(const p of patches){
      const dx=x-p.x,dz=z-p.z;
      const along=Math.abs(dx*p.c+dz*p.s);
      const across=Math.abs(dz*p.c-dx*p.s);
      if(along>=5.6||across>=4.6)continue;
      const weight=smoothJoin((5.6-along)/1.6)*smoothJoin((4.6-across)/1.6);
      return y+(p.level-y)*weight;
    }
    return y;
  };
}

// Each adjoining pair shares a top edge. Never connect opposite pavements.
export function rampKerbs(kerbs){
  const rows=kerbs.map(k=>({...k,startHeight:k.lowered?low:DAT_KERB_HEIGHT,endHeight:k.lowered?low:DAT_KERB_HEIGHT}));
  const last=new Map();
  for(const k of [...rows].sort((a,b)=>a.at-b.at)){
    const prev=last.get(k.side);
    if(prev && (prev.lowered||k.lowered) &&
      Math.hypot(k.x-prev.x,k.z-prev.z)<(k.length+prev.length)/2+.08){
      prev.endHeight=k.startHeight=low;
    }
    last.set(k.side,k);
  }
  return rows;
}

export function onPavement(k,point){
  const s=k.sidewalk;
  const dx=point.x-s.x,dz=point.z-s.z;
  if(Math.abs(dx)>2||Math.abs(dz)>2)return false;
  const c=Math.cos(s.angle),sin=Math.sin(s.angle);
  return Math.abs(dx*c+dz*sin)<=s.length/2+.02 &&
    Math.abs(dz*c-dx*sin)<=DAT_SIDEWALK_WIDTH/2+.02;
}

export function pavementLift(k,point){
  const a=k.startHeight??(k.lowered?low:DAT_KERB_HEIGHT);
  const b=k.endHeight??a;
  const s=k.sidewalk;
  const along=(point.x-s.x)*Math.cos(s.angle)+(point.z-s.z)*Math.sin(s.angle);
  return a+(b-a)*Math.max(0,Math.min(1,.5+along/s.length));
}
