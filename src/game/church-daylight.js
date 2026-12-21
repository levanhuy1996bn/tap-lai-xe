// Side windows and the projected image share the same local coordinates.
export function naveWindows(site){
  const style=site.style??site.id;
  const spring=style==='anh-sao'?6.6:style==='thien-an'?4.6:4.15;
  return {spring,sill:2.94,height:spring-3.1,first:-3.95,spacing:3.7,width:1.94};
}
export function chapelSun(hour,clarity=1){
  const a=(hour-6)*Math.PI/12,x=Math.cos(a),y=Math.sin(a);
  const gain=Math.min(1,Math.max(0,y*4))*Math.min(1,Math.abs(x)*4)*clarity;
  return [x,Math.max(.246,y),gain];
}
