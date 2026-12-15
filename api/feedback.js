const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const limits=new Map();
function allow(ip){
  const now=Date.now();
  let bucket=limits.get(ip);
  if(!bucket||bucket.until<=now){
    if(limits.size>=4096){
      for(const [key,value] of limits)if(value.until<=now)limits.delete(key);
      if(limits.size>=4096)return false;
    }
    bucket={until:now+60000,count:0};
    limits.set(ip,bucket);
  }
  return ++bucket.count<=20;
}
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  const fail=(status,code)=>res.status(status).json({code});
  if(req.method!=='POST')return fail(405,'method');
  const env=process.env;
  const base=env.VITE_SUPABASE_URL;
  const secret=env.SUPABASE_SECRET_KEY;
  const host=env.TURNSTILE_HOSTNAME;
  if(env.FEEDBACK_PAUSED==='1'||!base||!secret||!host||!env.TURNSTILE_SECRET_KEY||!env.VITE_SUPABASE_PUBLISHABLE_KEY)
    return fail(503,'paused');
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')||Number(req.headers['content-length'])>12000)
    return fail(400,'invalid');
  const auth=req.headers.authorization;
  if(!/^Bearer [\w.-]{20,8192}$/.test(auth||''))return fail(401,'login');
  const ip=req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown';
  if(!allow(ip))return fail(429,'busy');
  const {ticket,category,body,build,diagnostics,proof}=req.body||{};
  if(typeof ticket!=='string'||!uuid.test(ticket)||!['bug','idea'].includes(category)||
    typeof body!=='string'||body.trim().length<5||body.length>1000||
    typeof build!=='string'||!/^[A-Za-z0-9._-]{1,48}$/.test(build)||
    (diagnostics!=null&&(typeof diagnostics!=='string'||diagnostics.length>500))||
    typeof proof!=='string'||!proof||proof.length>2048)return fail(400,'invalid');
  const signal=AbortSignal.timeout(8000);
  try{
    const captcha=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',signal,body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:proof})
    });
    if(!captcha.ok)return fail(503,'busy');
    const check=await captcha.json();
    if(check.success!==true||check.action!=='feedback'||check.hostname!==host)return fail(403,'challenge');
    const session=await fetch(new URL('/auth/v1/user',base),{signal,headers:{
      apikey:env.VITE_SUPABASE_PUBLISHABLE_KEY,Authorization:auth
    }});
    if(!session.ok)return session.status>=500?fail(503,'busy'):fail(401,'login');
    const user=await session.json();
    if(!uuid.test(user.id)||user.is_anonymous)return fail(401,'login');
    const result=await fetch(new URL('/rest/v1/rpc/vdo_submit_feedback',base),{
      method:'POST',signal,headers:{apikey:secret,'Content-Type':'application/json'},
      body:JSON.stringify({p_owner:user.id,p_ticket:ticket,p_category:category,p_body:body.trim(),
        p_build:build,p_diagnostics:diagnostics??null})
    });
    const data=await result.json();
    if(result.ok&&data===ticket)return res.status(200).json({ticket});
    const code=data?.message;
    if(['cooldown','hourly','daily','full'].includes(code))return fail(429,code);
    return fail(503,code==='paused'?'paused':'busy');
  }catch{return fail(503,'busy')}
}
