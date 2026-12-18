export function frameHistory(){
  const recent=new Float32Array(240);
  let count=0,elapsed=0,slow=0,physics=0,draw=0;
  return {
    record(seconds,simulation,render){
      if(!(seconds>0&&seconds<=1))return;
      recent[count++%recent.length]=seconds*1000;
      elapsed+=seconds;
      if(seconds>.05)slow++;
      physics=Math.max(physics,simulation);
      draw=Math.max(draw,render);
    },
    report(){
      const sorted=recent.slice(0,Math.min(count,recent.length)).sort();
      const report={frames:count,seconds:Math.round(elapsed),slow,
        p95:Math.round(sorted[Math.ceil(sorted.length*.95)-1]||0),worst:Math.round(sorted.at(-1)||0),
        simulationMs:Math.round(physics),drawMs:Math.round(draw)};
      physics=draw=0;
      return report;
    }
  };
}
