// Mutable reference read by the existing lighting and main camera passes.
export const defaults=Object.freeze({
  azimuth:0,exposure:1,sun:1,fog:1,shadow:1,roughness:1,bloom:true,edges:true,vignette:true
});
export const tuning={...defaults};
