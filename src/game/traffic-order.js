// Station coordinates increase in the direction of travel in both lists.
export function buildIndex(rows){
  const order=fn=>rows.map((row,i)=>[fn(row),i]).filter(([at])=>Number.isFinite(at)).sort((a,b)=>a[0]-b[0]);
  return {near:order(j=>j.at),forward:order(j=>j.stopAt??j.crossingAt-2.2),reverse:order(j=>-(j.reverseStopAt??j.at+7.7))};
}
export function lowerBound(rows,value){
  let lo=0,hi=rows.length;
  while(lo<hi){
    const i=(lo+hi)>>>1;
    if(rows[i][0]<value)lo=i+1;
    else hi=i;
  }
  return lo;
}
