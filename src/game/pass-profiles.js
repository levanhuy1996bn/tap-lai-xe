// Lateral reach, height gain and stopping pocket in the compressed road network.
export const summits={
  mp:{road:'mp/sp',reach:-81,rise:31,stop:25,view:'Hẻm Tu Sản · Sông Nho Quế'},
  kp:{road:'hn/kp',reach:112,rise:23,stop:42,view:'Ruộng bậc thang Mù Cang Chải'},
  pd:{road:'kp/pd',reach:-96,rise:26,stop:10,view:'Đỉnh Pha Đin'},
  oq:{road:'oq/pd',reach:72,rise:34,stop:60,view:'Săn mây Ô Quy Hồ'}
};
export function switchbacks(key,vertices){
  for(const [id,profile] of Object.entries(summits)){
    if(profile.road!==key)continue;
    const first=key.startsWith(id+'/');
    const [x,z]=first?vertices[0]:vertices.at(-1);
    const [u,v]=first?vertices[1]:vertices.at(-2);
    const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
    // O Quy Ho's original first bend lay inside the last switchback.
    if(length<520)vertices.splice(first?1:vertices.length-2,1);
    const reach=profile.reach;
    // Two rounded reversals. Preserve the summit straight and the link endpoints.
    const turns=[[240,0],[240,reach],[310,reach],[310,-reach*.77],[380,-reach*.77],[380,0],[460,0]]
      .map(([along,side])=>[x+dx*along-dz*side,z+dz*along+dx*side]);
    if(first)vertices.splice(1,0,...turns);
    else vertices.splice(vertices.length-1,0,...turns.reverse());
  }
}
export const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export const riverX=f=>27+5*Math.sin(f*.047);
export const gorgeX=f=>44+8*Math.sin(f*.036);
export function riverPose(t){
  // Turn continuously at the far end instead of reversing the camera.
  const a=Math.PI*2*t,f=6+66*(1-Math.cos(a)),x=riverX(f)+2.1*Math.sin(a);
  const df=66*Math.sin(a),dx=.235*Math.cos(f*.047)*df+2.1*Math.cos(a);
  return {x,f,heading:Math.atan2(-dx,df),cave:f>50&&f<79};
}
