const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function project(p, a, b) {
  const x = b.x - a.x, z = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.z - a.z) * z) / (x*x + z*z)));
  return { x: a.x + t*x, z: a.z + t*z };
}

// The loaded roads are at grade. Split crossing segments before searching,
// including intersections where neither polyline has a vertex.
export function roadGraph(route) {
  const cells = new Map(), segments = [], nodes = new Map();
  function node(p) {
    const key = Math.round(p.x * 1000) + ':' + Math.round(p.z * 1000);
    if (!nodes.has(key)) nodes.set(key, { x: p.x, z: p.z, links: new Set() });
    return nodes.get(key);
  }
  const roads=route.national?[...route.sideRoads.filter(r=>!r.national),...route.national]:route.sideRoads;
  for (const road of [route.main,...roads]) {
    const { points } = road;
    for (let i = 1; i < points.length; i++) {
      const a = node(points[i-1]), b = node(points[i]);
      if (a === b) continue;
      const segment = { a, b, cuts: new Set([a,b]) };
      const dx = b.x-a.x, dz = b.z-a.z;
      const checked = new Set();
      for (let x = Math.floor(Math.min(a.x,b.x)/32); x <= Math.floor(Math.max(a.x,b.x)/32); x++) {
        for (let z = Math.floor(Math.min(a.z,b.z)/32); z <= Math.floor(Math.max(a.z,b.z)/32); z++) {
          const key = x + ':' + z;
          if (!cells.has(key)) cells.set(key, []);
          const bucket = cells.get(key);
          for (const other of bucket) {
            if (checked.has(other)) continue;
            checked.add(other);
            const c = other.a, d = other.b;
            const ux = d.x-c.x, uz = d.z-c.z, det = dx*uz-dz*ux;
            if (Math.abs(det) < 1e-9) continue;
            const t = ((c.x-a.x)*uz-(c.z-a.z)*ux)/det;
            const u = ((c.x-a.x)*dz-(c.z-a.z)*dx)/det;
            if (t < -1e-8 || t > 1.00000001 || u < -1e-8 || u > 1.00000001) continue;
            const joint = node({x:a.x+t*dx, z:a.z+t*dz});
            segment.cuts.add(joint);
            other.cuts.add(joint);
          }
          bucket.push(segment);
        }
      }
      segments.push(segment);
    }
  }
  const edges = [];
  for (const {a,cuts} of segments) {
    const sorted = [...cuts].sort((p,q) => distance(p,a)-distance(q,a));
    for (let i=1; i<sorted.length; i++) {
      const p = sorted[i-1], q = sorted[i];
      p.links.add(q);
      q.links.add(p);
      edges.push([p,q]);
    }
  }
  return edges;
}

function nearest(edges, point) {
  let best = Infinity, hit;
  for (const edge of edges) {
    const p = project(point, ...edge);
    const gap = distance(point,p);
    if (gap < best) {
      best = gap;
      hit = { ...p, edge, gap };
    }
  }
  return hit;
}

export function snapDestination(edges, point) {
  const hit = nearest(edges, point);
  return hit && hit.gap <= 35 ? {x:hit.x,z:hit.z} : null;
}

// Virtual start and finish never mutate the cached graph.
function streetCut({x,z,angle},span=8){
  // A transverse cut also handles virtual start/finish nodes on a long edge.
  const c=Math.cos(angle),s=Math.sin(angle);
  const along=p=>(p.x-x)*c+(p.z-z)*s;
  const across=p=>(p.z-z)*c-(p.x-x)*s;
  return (a,b)=>{
    const u=along(a),v=along(b);
    if((u<0)===(v<0))return false;
    return Math.abs((across(a)*v-across(b)*u)/(v-u))<Math.max(4,span/2);
  };
}
export function navigate(edges,car,target,hazard,limits){
  const direct=search(edges,car,target);
  if(!direct||(!hazard&&!limits?.length))return direct;
  const cuts=(limits??[]).map(site=>streetCut(site));
  const heavy=(a,b)=>cuts.some(cut=>cut(a,b));
  const incident=hazard&&streetCut(hazard.stop,hazard.span);
  const blocked=(a,b)=>heavy(a,b)||incident?.(a,b);
  if(!direct.points.some((b,i,list)=>i&&blocked(list[i-1],b)))return direct;
  const around=search(edges,car,target,blocked);
  const restricted=direct.points.some((b,i,list)=>i&&heavy(list[i-1],b));
  if(around)return {...around,detour:restricted?'Cấm xe trên 3,5 t':hazard.name};
  if(restricted)return {blocked:'Cấm xe trên 3,5 t'};
  if(hazard.closed)return {blocked:hazard.name};
  return {...direct,caution:hazard.name};
}

function search(edges,car,target,blocked) {
  const start = nearest(edges, car), goal = nearest(edges, target);
  if (!start || goal.gap > 35) return null;
  const open = new Set([start]), costs = new Map([[start,0]]), prev = new Map();
  const score = n => costs.get(n) + distance(n,goal);
  while (open.size) {
    let at;
    for (const n of open) if (!at || score(n) < score(at)) at = n;
    if (at === goal) {
      const points = [];
      for (let p = goal; p; p = prev.get(p)) points.push({ x:p.x, z:p.z });
      return { points:points.reverse(), metres:costs.get(goal)+start.gap };
    }
    open.delete(at);
    const next = [...(at.links ?? start.edge)];
    if (goal.edge.includes(at) || (at === start && goal.edge === start.edge)) next.push(goal);
    for (const n of next) {
      if(blocked?.(at,n))continue;
      const cost = costs.get(at) + distance(at,n);
      if (cost >= (costs.get(n) ?? Infinity)) continue;
      costs.set(n,cost);
      prev.set(n,at);
      open.add(n);
    }
  }
  return null;
}

// Look across several samples so a rounded intersection produces one cue.
export function nextTurn(points) {
  let travelled = 0;
  for (let i=1; i<points.length-1; i++) {
    const p = points[i];
    travelled += distance(points[i-1],p);
    if (travelled > 150) break;
    let a=i-1, b=i+1;
    while (a>0 && distance(points[a],p)<10) a--;
    while (b<points.length-1 && distance(points[b],p)<10) b++;
    const dx=p.x-points[a].x, dz=p.z-points[a].z;
    const ex=points[b].x-p.x, ez=points[b].z-p.z;
    const angle = Math.atan2(dx*ez-dz*ex, dx*ex+dz*ez);
    if (Math.abs(angle)>.72) return {side:angle>0?'phải':'trái',metres:Math.round(travelled)};
  }
  return null;
}
