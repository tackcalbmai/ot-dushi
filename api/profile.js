'use strict';
// Same-origin façade for the managed email OTP endpoints. Never expose the
// upstream response, bearer credentials or session caches to browser scripts.
const identity=require('../lib/identity');
const {query,origin,digest}=identity;
const {createHash}=require('node:crypto');
const auth='https://ep-dry-base-bh704zzq.neonauth.c-10.eu-central-1.aws.neon.tech/nosirds/auth';
async function upstream(path,pair,body){
 const headers={origin,accept:'application/json'};
 if(pair)headers.cookie=pair;
 if(body)headers['content-type']='application/json';
 const response=await fetch(auth+'/'+path,{method:body?'POST':'GET',headers,
   body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000),redirect:'error',cache:'no-store'});
 const data=await response.json().catch(()=>null);
 if(response.status===429||data?.code==='TOO_MANY_ATTEMPTS')throw Error('limit');
 if(response.status>=500||response.status===404)throw Error('offline');
 const next=response.headers.getSetCookie().map(s=>s.split(';')[0]).find(s=>/session[_-]?token=/i.test(s));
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
  const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
  async function view(user){
   if(!user)return send(200,{user:null,apple:process.env.OD_APPLE_ENABLED==='1'});
   const keys=await query('SELECT credential AS id,added FROM public.od_keys WHERE uid=$1 ORDER BY added DESC',[user.id]);
   return send(200,{user:{id:user.id,email:user.email,keys,method:user.method,fresh:user.fresh},cards:await list(user.id)});
  }
  async function login(id,method){
   const [user]=await query('SELECT id,email FROM neon_auth."user" WHERE id=$1 AND "emailVerified" AND NOT coalesce(banned,false)',[id]);
   if(!user)return error(401,'expired');
   await identity.open(req,res,id,method);
   return await view({...user,fresh:true,method});
  }
  if(action==='signout'||action==='signoutAll'){
   await identity.logout(req,res,action==='signoutAll');return await view(null);
  }
  if(action==='social'){
   await permit('social:'+ip,30,600);
   if(typeof body.proof!=='string'||body.proof.length<16||body.proof.length>512)return error(400,'request');
   const [session]=await query(`SELECT "userId" AS uid FROM neon_auth.session
    WHERE token=$1 AND "expiresAt">now() AND "createdAt">now()-interval '5 minutes' AND "impersonatedBy" IS NULL`,[body.proof]);
   if(!session)return error(401,'expired');
   await permit('exchange:'+body.proof,1,360);
   return await login(session.uid,'social');
  }
  if(['enrollOptions','enrollFinish','keyOptions','keyFinish'].includes(action)){
   await permit('keys:'+ip,80,600);
   const user=await identity.current(req);
   const data=await require('../lib/passkeys')(req,user,body);
   if(data.uid)return await login(data.uid,'passkey');
   if(data.added)return await view(user);
   return send(200,data);
  }
  if(['send','verify','password','resetSend','resetFinish'].includes(action)){
   const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';
   if(email.length>254||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return error(400,'email');
   const sending=action==='send'||action==='resetSend';
   const reset=action.startsWith('reset');
   if(!sending&&action!=='password'&&!/^\d{6}$/.test(typeof body.code==='string'?body.code:''))return error(400,'code');
   const password=body.password;
   if((action==='password'||action==='resetFinish')&&(typeof password!=='string'||password.length>128||password.length<(reset?15:1)))return error(400,'password');
   await permit(action+':ip:'+ip,sending?18:40,600);
   await permit(action+':address:'+email,sending?1:6,sending?60:300);
   if(sending){
    await query('DELETE FROM public.od_login_limits WHERE until_at<now()',[]);
    const result=reset?await upstream('email-otp/request-password-reset','',{email}):await upstream('email-otp/send-verification-otp','',{email,type:'sign-in'});
    if(!result.ok||!result.data?.success)return error(503,'offline');
    return send(200,{sent:true});
   }
   if(reset){
    const changed=await upstream('email-otp/reset-password','',{email,otp:body.code,password});
    if(!changed.ok||!changed.data?.success)return error(400,'code');
    await query('DELETE FROM public.od_sessions WHERE uid=(SELECT id FROM neon_auth."user" WHERE email=$1)',[email]);
    await identity.logout(req,res,false);return await view(null);
   }
   const result=action==='password'?await upstream('sign-in/email','',{email,password}):await upstream('sign-in/email-otp','',{email,otp:body.code});
   if(!result.ok)return error(400,action==='password'?'password':'code');
   const user=result.data?.user;
   if(!user?.id||user.emailVerified!==true||user.email.toLowerCase()!==email||(!result.data.token&&!result.next))return error(503,'offline');
   if(result.next)await upstream('sign-out',result.next,{}).catch(()=>{});
   return await login(user.id,action==='password'?'password':'email');
  }
  if(!['session','favorite','removeKey'].includes(action))return error(400,'request');
  const user=await identity.current(req);
  if(!user)return action==='session'?view(null):error(401,'expired');
  if(action==='removeKey'){
   if(!user.fresh||user.method==='password'||body.owner!==user.id)return error(403,'fresh');
   await query('DELETE FROM public.od_keys WHERE uid=$1 AND credential=$2',[user.id,body.id]);
   await identity.logout(req,res,true);
   return await view(null);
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
  return await view(user);
 }catch(e){
  if(e.message==='limit')return error(429,'limit');
  if(['expired','fresh','key'].includes(e.message))return error(401,e.message);
  return error(503,'offline');
 }
};
