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
  return typeof next==='string'&&/^\d+\.\d+\.(?:\d+\.)?[a-z0-9]+$/.test(next)&&next!==current;
}

export const isLoopback=host=>['localhost','127.0.0.1','[::1]'].includes(host);
export function challengeError(code,host){
  const id=String(code);
  if(id==='110200')return 'Cloudflare chưa cho phép tên miền '+host+' (110200).';
  if(id==='110100'||id==='110110')return 'Kiểm tra Site Key của Turnstile ('+id+').';
  if(id==='110600'||id==='110620')return 'Xác minh đã hết hạn. Hãy thử lại.';
  if(id==='load'||id==='200500')return 'Không tải được Turnstile. Kiểm tra kết nối tới challenges.cloudflare.com.';
  return 'Không xác minh được'+(/^\d{6}$/.test(id)?' (Cloudflare '+id+')':'')+'.';
}
