'use strict';
// Same-origin façade for the managed email OTP endpoints. Never expose the
// upstream response, bearer credentials or session caches to browser scripts.
const {neon}=require('@neondatabase/serverless');
const {createHash}=require('node:crypto');
const origin='https://ot-dushi-two.vercel.app';
const auth='https://ep-dry-base-bh704zzq.neonauth.c-10.eu-central-1.aws.neon.tech/nosirds/auth';
const cookieName='__Host-nosirds';
const sessionPair=/^(?:__Secure-|__Host-)?[\w.-]*session[_-]?token=[^\s;,]{1,2048}$/i;
let sql;
async function query(statement,params){
 if(!sql)sql=neon(process.env.OD_DATABASE_URL);
 return sql.query(statement,params,{fetchOptions:{signal:AbortSignal.timeout(9000)}});
}
function cookie(req){
 const raw=req.headers.cookie?.split(/;\s*/).find(x=>x.startsWith(cookieName+'='));
 if(!raw||raw.length>3200)return '';
 const pair=Buffer.from(raw.slice(cookieName.length+1),'base64url').toString();
 return sessionPair.test(pair)?pair:'';
}
function setCookie(res,pair){
 const value=pair?Buffer.from(pair).toString('base64url'):'';
 res.setHeader('Set-Cookie',cookieName+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+(pair?604800:0));
}
async function upstream(path,pair,body){
 const headers={origin,accept:'application/json'};
 if(pair)headers.cookie=pair;
 if(body)headers['content-type']='application/json';
 const response=await fetch(auth+'/'+path,{method:body?'POST':'GET',headers,
   body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000),redirect:'error',cache:'no-store'});
 const data=await response.json().catch(()=>null);
 if(response.status===429||data?.code==='TOO_MANY_ATTEMPTS')throw Error('limit');
 if(response.status>=500||response.status===404||response.status===403)throw Error('offline');
 const next=response.headers.getSetCookie().map(s=>s.split(';')[0]).find(s=>sessionPair.test(s));
 return {ok:response.ok,data,next};
}
async function permit(key,max,seconds){
 const bucket=createHash('sha256').update(key).digest('hex');
 const [row]=await query("INSERT INTO public.od_login_limits AS lim (bucket,attempts,until_at) VALUES ($1,1,now()+$2*interval '1 second') ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN lim.until_at<=now() THEN 1 ELSE lim.attempts+1 END, until_at=CASE WHEN lim.until_at<=now() THEN excluded.until_at ELSE lim.until_at END RETURNING attempts",[bucket,seconds]);
 if(!row||row.attempts>max)throw Error('limit');
}
async function list(id){
 return (await query('SELECT card FROM public.od_profile_favorites WHERE user_id=$1 ORDER BY saved_at DESC LIMIT 1000',[id])).map(r=>r.card);
}
module.exports=async function profile(req,res){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('Vary','Cookie');
 const send=(status,body)=>res.status(status).json(body);
 const error=(status,code)=>send(status,{error:code});
 const post=req.method==='POST';
 if(!post&&req.method!=='GET')return error(405,'method');
 if(post&&(req.headers.origin!==origin||!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')))return error(403,'origin');
 try{
  const body=post?req.body:{action:'session'};
  if(!body||typeof body!=='object'||JSON.stringify(body).length>16384)return error(400,'request');
  const {action}=body;
  const pair=cookie(req);
  if(action==='signout'){
   if(pair){
    const gone=await upstream('sign-out',pair,{});
    if(!gone.ok)return error(503,'offline');
   }
   setCookie(res,'');return send(200,{user:null});
  }
  if(action==='send'||action==='verify'){
   const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';
   if(email.length>254||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return error(400,'email');
   const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
   const sending=action==='send';
   if(!sending&&!/^\d{6}$/.test(typeof body.code==='string'?body.code:''))return error(400,'code');
   await permit(action+':ip:'+ip,sending?18:40,600);
   await permit(action+':address:'+email,sending?1:6,sending?60:300);
   if(sending){
    await query('DELETE FROM public.od_login_limits WHERE until_at<now()',[]);
    const result=await upstream('email-otp/send-verification-otp','',{email,type:'sign-in'});
    if(!result.ok||!result.data?.success)return error(503,'offline');
    return send(200,{sent:true});
   }
   const result=await upstream('sign-in/email-otp','',{email,otp:body.code});
   if(!result.ok)return error(400,'code');
   const user=result.data?.user;
   if(!result.next||!user?.id||user.emailVerified!==true||user.email.toLowerCase()!==email)return error(503,'offline');
   const cards=await list(user.id);
   setCookie(res,result.next);
   return send(200,{user:{id:user.id,email:user.email},cards});
  }
  if(!['session','favorite'].includes(action))return error(400,'request');
  const session=pair?await upstream('get-session',pair):null;
  const user=session?.data?.user;
  if(!session?.ok||!session.data?.session||!user?.id||user.emailVerified!==true){
   if(pair)setCookie(res,'');
   return action==='session'?send(200,{user:null}):error(401,'expired');
  }
  if(action==='favorite'){
   const {cards,save}=body;
   // A stale tab must never apply a change to a different signed-in account.
   if(body.owner!==user.id)return error(409,'expired');
   if(typeof save!=='boolean'||!Array.isArray(cards)||cards.length<1||cards.length>200||
      !cards.every(id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(id)))return error(400,'request');
   await permit('favorites:'+user.id,120,60);
   if(save){
    await query('INSERT INTO public.od_profile_favorites(user_id,card) SELECT $1,id FROM unnest($2::text[]) AS t(id) ON CONFLICT DO NOTHING',[user.id,cards]);
   }else{
    await query('DELETE FROM public.od_profile_favorites WHERE user_id=$1 AND card=ANY($2::text[])',[user.id,cards]);
   }
  }
  const cards=await list(user.id);
  if(session.next)setCookie(res,session.next);
  return send(200,{user:{id:user.id,email:user.email},cards});
 }catch(e){
  if(e.message==='limit')return error(429,'limit');
  return error(503,'offline');
 }
};
