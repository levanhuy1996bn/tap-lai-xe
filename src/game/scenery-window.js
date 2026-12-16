// Visibility only. Map generation, physics, traffic and GPS retain the entire route.
// Three cells beyond each edge cover fog (180 m), camera offset and building depth.
export const CELL = 80;
export const RINGS = 3;
export const sceneCell = x => Math.floor(x / CELL);

export function sceneWindow(col,row) {
  const left=(col-RINGS)*CELL, top=(row-RINGS)*CELL;
  const right=(col+RINGS+1)*CELL, bottom=(row+RINGS+1)*CELL;
  const ids=new Set();
  for(let i=col-RINGS;i<=col+RINGS;i++){
    for(let j=row-RINGS;j<=row+RINGS;j++)ids.add(i+','+j);
  }
  return {
    ids,left,right,
    contains:p=>p.x>=left&&p.x<right&&p.z>=top&&p.z<bottom,
    intersects:b=>b.maxX>=left&&b.minX<=right&&b.maxZ>=top&&b.minZ<=bottom
  };
}

// Include whole paths, even when both ends of a crossing lie outside the window.
export function streetGroups(route){
  return [...route.junctions,...route.villageWalking].map((junction,index)=>{
    let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
    function include(p){
      minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);
      minZ=Math.min(minZ,p.z);maxZ=Math.max(maxZ,p.z);
    }
    junction.lights.forEach(include);
    for(const person of junction.people)person.path?.points.forEach(include);
    return {junction,index,minX,maxX,minZ,maxZ};
  });
}

// Road and paint indices are ordered by distance along the road. Keep one draw
// call even for a hairpin: include the span between the first and last close batch.
export function roadBatches(positions, indices) {
  const batches=[];
  const stride=6*256;
  for(let start=0;start<indices.length;start+=stride){
    const end=Math.min(start+stride,indices.length);
    let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
    for(let i=start;i<end;i++){
      const offset=indices[i]*3;
      const x=positions[offset],z=positions[offset+2];
      minX=Math.min(minX,x);maxX=Math.max(maxX,x);
      minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);
    }
    batches.push({start,end,minX,maxX,minZ,maxZ});
  }
  return batches;
}

export function roadRange(batches,x,z){
  let start=null,end=0;
  for(const batch of batches){
    if(batch.minX>x+240||batch.maxX<x-240||batch.minZ>z+240||batch.maxZ<z-240)continue;
    start??=batch.start;
    end=batch.end;
  }
  return {start:start??0,count:start===null?0:end-start};
}

// Index by the same half-open cells as sceneWindow, including negative coordinates.
export function sceneIndex(items){
  const cells=new Map();
  for(const item of items){
    const id=sceneCell(item.x)+','+sceneCell(item.z);
    if(!cells.has(id))cells.set(id,[]);
    cells.get(id).push(item);
  }
  return cells;
}
export function visibleItems(cells,area){
  const visible=[];
  for(const id of area.ids){
    const batch=cells.get(id);
    if(batch)for(const item of batch)visible.push(item);
  }
  return visible;
}
