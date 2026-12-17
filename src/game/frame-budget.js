// Measure whole windows so a single shader compilation cannot change resolution.
export function frameBudget(ceiling,adaptive,saver=false,target=30){
  let elapsed=0,frames=0,trend=0,dpr=ceiling;
  return delta=>{
    if(delta<=0||delta>1){elapsed=frames=trend=0;return}
    elapsed+=delta;
    frames++;
    if(elapsed<1)return;
    const fps=Math.round(frames/elapsed);
    elapsed=frames=0;
    if(adaptive){
      trend=fps<(saver?target*.8:32)?Math.min(0,trend)-1:fps>=(saver?target-1:53)?Math.max(0,trend)+1:0;
      if(trend<=-2||trend>=5){
        dpr=Math.min(ceiling,Math.max(Math.min(ceiling,.75),dpr+(trend<0?-.25:.125)));
        trend=0;
      }
    }
    return {fps,dpr};
  };
}

// Preserve cadence across displays with different refresh rates.
export function frameDue(next,now,fps=30){
  const period=1000/fps;
  if(now+.5<next)return next;
  return now-next>=period?now+period:next+period;
}

// Drop secondary detail only after sustained pressure. Restore it more slowly
// than resolution so a single shader compile cannot toggle scenery repeatedly.
export function detailBudget(saver=false,target=30){
  let slow=0,fast=0,reduced=false;
  return fps=>{
    slow=fps<(saver?target*.8:32)?slow+1:0;
    fast=fps>=(saver?target-1:53)?fast+1:0;
    if(slow>=3)reduced=true;
    if(fast>=8)reduced=false;
    return reduced;
  };
}
