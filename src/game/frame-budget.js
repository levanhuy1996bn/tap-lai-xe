// Measure whole windows so a single shader compilation cannot change resolution.
export function frameBudget(ceiling,adaptive){
  let elapsed=0,frames=0,trend=0,dpr=ceiling;
  return delta=>{
    if(delta<=0||delta>1){elapsed=frames=trend=0;return}
    elapsed+=delta;
    frames++;
    if(elapsed<1)return;
    const fps=Math.round(frames/elapsed);
    elapsed=frames=0;
    if(adaptive){
      trend=fps<32?Math.min(0,trend)-1:fps>=53?Math.max(0,trend)+1:0;
      if(trend<=-2||trend>=5){
        dpr=Math.min(ceiling,Math.max(.75,dpr+(trend<0?-.25:.125)));
        trend=0;
      }
    }
    return {fps,dpr};
  };
}
