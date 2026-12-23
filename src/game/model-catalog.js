// Paths are resolved only by the requesting scene. Preview assets stay outside public/.
export const senBenchModel={path:'models/sen-bench.glb',width:1.8,limit:128*1024};
export const senTrialModels={
  lan:{url:'/src/sen95/lan.glb',heightWithHat:1.721,compression:'meshopt',lod:[7,17],limit:300*1024},
  walker:{url:'/src/sen95/walker.glb',height:1.71,compression:'none'},
  park:{url:'/src/sen95/park.hdr',intensity:.55}
};
