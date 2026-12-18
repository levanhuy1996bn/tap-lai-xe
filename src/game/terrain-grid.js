import {BufferGeometry,Float32BufferAttribute,PlaneGeometry} from 'three';
import {TILE} from './terrain-window.js';

// Coarsen only the interior. Both grids sample boundary heights every 2 m,
// including the four corners, so adjacent tiles can switch independently.
function distantGrid(){
  const n=30,points=[],faces=[];
  const vertex=(i,j)=>{
    points.push(TILE*(i/n-.5),TILE*(.5-j/n),0);
    return points.length/3-1;
  };
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)vertex(i,j);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=j*(n+1)+i,b=a+n+1;
    if(i&&j&&i<n-1&&j<n-1){
      faces.push(a,b,a+1,b,b+1,a+1);
      continue;
    }
    const ring=[a];
    if(!i)ring.push(vertex(i,j+.5));
    ring.push(b);
    if(j===n-1)ring.push(vertex(i+.5,j+1));
    ring.push(b+1);
    if(i===n-1)ring.push(vertex(i+1,j+.5));
    ring.push(a+1);
    if(!j)ring.push(vertex(i+.5,j));
    const center=vertex(i+.5,j+.5);
    ring.forEach((k,i)=>faces.push(center,k,ring[(i+1)%ring.length]));
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(points,3));
  g.setAttribute('uv',new Float32BufferAttribute(new Float32Array(points.length/3*2),2));
  g.setIndex(faces);
  return g;
}

let coarse;
export function terrainGrid(far){
  if(!far)return new PlaneGeometry(TILE,TILE,60,60);
  coarse??=distantGrid();
  return coarse.clone();
}

export function terrainDetail(tile,previous){
  const far=tile.distance>=(previous?.far?90:120);
  return previous?.far===far?previous:{...tile,far};
}
