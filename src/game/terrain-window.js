export const TILE=120;
export const STEP=30;
// Maximum of all 16 possible offsets of the 30 m cell within a 120 m tile.
export const TILE_LIMIT=23;

// Include every tile within camera range of any position in the current cell.
// The 190 m far plane has 30 m spare for camera offset and streaming.
export function terrainWindow({x,z}){
  const col=Math.floor(x/STEP),row=Math.floor(z/STEP);
  const cx=col*STEP,cz=row*STEP;
  const tiles=[];
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    const left=(Math.floor(x/TILE)+i)*TILE,top=(Math.floor(z/TILE)+j)*TILE;
    const right=left+TILE,bottom=top+TILE;
    const distance=Math.hypot(Math.max(0,left-cx-STEP,cx-right),Math.max(0,top-cz-STEP,cz-bottom));
    if(distance<=220)tiles.push({left,top,right,bottom,key:left+','+top,distance});
  }
  tiles.sort((a,b)=>a.distance-b.distance);
  if(tiles.length>TILE_LIMIT)tiles.length=TILE_LIMIT;
  return {col,row,tiles,keys:new Set(tiles.map(t=>t.key))};
}
