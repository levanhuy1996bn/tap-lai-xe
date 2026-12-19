export function deviceSample(battery,mem){
  const read=(pattern,text)=>Number(pattern.exec(text)?.[1]??NaN);
  const level=read(/\blevel:\s*(\d+)/,battery),scale=read(/\bscale:\s*(\d+)/,battery);
  const temp=read(/temperature:\s*(-?\d+)/,battery);
  const pss=read(/TOTAL PSS:\s*(\d+)/,mem);
  return {batteryPct:scale>0&&Number.isFinite(level)?100*level/scale:null,
    plugged:battery?/(USB|AC|Wireless) powered: true/.test(battery):null,
    batteryC:Number.isFinite(temp)?temp/10:null,chromePssMiB:pss>0?Math.round(pss/1024):null};
}
export function summary(rows){
  if(!rows.length)throw Error('No rendered frames');
  const percentile=(key,p)=>{
    const values=rows.map(r=>r[key]).filter(Number.isFinite).sort((a,b)=>a-b);
    return values.length?+values[Math.ceil(p*values.length)-1].toFixed(2):null;
  };
  return {frames:rows.length,fps:+(1000*rows.length/rows.reduce((n,r)=>n+r.ms,0)).toFixed(1),
    p95ms:percentile('ms',.95),slow:rows.filter(r=>r.ms>50).length,
    gpuMs:percentile('gpu',.5),gpuSamples:rows.filter(r=>Number.isFinite(r.gpu)).length,
    calls:percentile('calls',.5),triangles:percentile('tris',.5)};
}
