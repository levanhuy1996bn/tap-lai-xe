import {inArcade} from './lotus-park.js';
import {datRandom} from '../dat-geometry.js';
import {landscapeAt,PATCH} from '../dat-landscape.js';

// Separate streams keep the existing trees, flowers and stones fixed at every LOD.
export function forestFloor(route,i,j){
  const rng=datRandom('understory:'+route.seed+':'+i+':'+j);
  const grass=[],shrubs=[],bamboo=[];
  for(let n=0;n<58;n++){
    const x=(i+rng())*PATCH,z=(j+rng())*PATCH;
    if(landscapeAt(route,x,z)!=='highlands')continue;
    const pass=route.pass;
    if(pass&&z< -900&&z> -1650){
      if(pass.water(x,z)?.distance<10||[5,6,7,8,10].some(id=>Math.abs(pass.sites[id].x-x)<68&&Math.abs(pass.sites[id].z-z)<77))continue;
    }
    const thicket=Math.sin(x*.21+z*.14)+Math.cos(z*.28-x*.11);
    const tall=n<4&&thicket>.2;
    const bush=!tall&&n<19&&thicket>-.6;
    const scale=.67+rng()*.62;
    if(route.district&&inArcade(x,z,2)||route.inBay?.({x,z})||route.pavement({x,z},{margin:tall?2.7:bush?1.75:1.05}))continue;
    const ground=route.terrainAt(x,z);
    if(ground<route.heightAt(x,z)-.15)continue;
    const color=tall?'#acc867':bush?(n%2?'#729346':'#47815a'):thicket>.65?'#c5bb66':'#91ac51';
    (tall?bamboo:bush?shrubs:grass).push({x,y:ground-.18,z,scale,yaw:rng()*Math.PI*2,color});
  }
  return {grass,shrubs,bamboo};
}

export function broadleaf(tree){
  return Math.sin(tree.x*.097+tree.z*.081)+.58*Math.cos(tree.z*.31)>.48;
}
