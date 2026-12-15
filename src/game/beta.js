const kinds=new Set(['Error','TypeError','SyntaxError','RangeError','ReferenceError','URIError','EvalError']);
const pages=new Set(['nghe-nghiep','gara','doan-xe','kham-pha','lai-tu-do','truong-lai','ly-thuyet','cong-dong','huong-dan','xem-xe']);
let lastError='',reading=null;
export function recordError(error,line,source='JS'){
  // Never retain arbitrary messages, filenames, URLs, promise values or stacks.
  const kind=error instanceof Error&&kinds.has(error.name)?error.name:'Error';
  lastError=source+' '+kind+(Number.isSafeInteger(line)&&line>0?' L'+line:'');
}
export function recordFps(fps){reading={fps,time:Date.now()}}
export function diagnostics(hash,width,height,touch){
  const page=hash.slice(1).split('/')[0];
  return [pages.has(page)?page:'sanh',touch?'Cảm ứng':'Chuột / phím',width+'×'+height,
    reading&&Date.now()-reading.time<15000?reading.fps+' FPS':'',lastError].filter(Boolean).join(' · ');
}
export function newerBuild(current,next){
  return typeof next==='string'&&/^\d+\.\d+\.[a-z0-9]+$/.test(next)&&next!==current;
}
