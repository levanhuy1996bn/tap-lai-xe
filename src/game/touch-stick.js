// The left thumb of a football game: one analogue stick for walking and riding.
// x points right, y points forward, both -1..1.
export const stickRadius=54;
const dead=.16;

export function stickVector(dx,dy,radius=stickRadius) {
  const length=Math.hypot(dx,dy),raw=Math.min(1,length/radius);
  if(!(raw>dead))return null;
  const force=Math.min(1,(raw-dead)/(.94-dead));
  return {x:dx/length*force,y:-dy/length*force,force};
}

// A thumb that slides past the rim drags the base along, so turning back is immediate.
export function trailOrigin(origin,x,y,radius=stickRadius) {
  const dx=x-origin.x,dy=y-origin.y,length=Math.hypot(dx,dy),reach=radius*1.3;
  if(length<=reach)return origin;
  return {x:x-dx/length*reach,y:y-dy/length*reach};
}

export function stickInput({x,y,force},bike) {
  if(!bike)return {left:Math.max(0,-x),right:Math.max(0,x),throttle:Math.max(0,y),brake:Math.max(0,-y),stick:force};
  const side=Math.abs(x)<.1?0:Math.sign(x)*Math.min(1,Math.abs(x)**1.4*1.1);
  const turn={left:Math.max(0,-side),right:Math.max(0,side)};
  // Pulling the thumb back brakes first, then pushes the bike backwards.
  const back=y<-.4&&-y>Math.abs(x)*.8;
  if(bike.side)return {...turn,throttle:y>.3?1:0,brake:back?1:0};
  // Ease off through a hard turn so the bike can follow the thumb around a corner.
  return {...turn,throttle:back?0:Math.max(.12,force*(1-.55*x*x)),pushBack:back};
}

// Light push strolls, the rim runs, with no jump between the two.
export function strollPace(force,walk,run) {
  const t=Math.max(0,Math.min(1,(force-.5)/.42));
  return force<.5?walk*Math.max(.45,force/.5):walk+(run-walk)*t*t*(3-2*t);
}
