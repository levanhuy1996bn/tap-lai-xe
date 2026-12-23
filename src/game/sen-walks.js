// Sidewalk limits follow the two separated streets. Keep the roundabout clear.
export const walks=[
  {left:-397,right:-223,side:1,depth:5.6},
  {left:-505.5,right:-432.5,side:1,depth:5.6},
  {left:-389,right:-281,side:-1,depth:6.6}
];

export function onSenWalk(x,z){
  if(z<238||z>262)return false;
  return walks.some(({left,right,side,depth})=>{
    const distance=(250-z)*side-4.8;
    return x>=left&&x<=right&&distance>=-.1&&distance<=depth+.1;
  });
}
