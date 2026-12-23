'use strict';
const {randomBytes,createHash}=require('node:crypto');
const {neon}=require('@neondatabase/serverless');
const origin='https://ot-dushi-two.vercel.app',rpID=new URL(origin).hostname;
const random=()=>randomBytes(32).toString('base64url');
const digest=key=>createHash('sha256').update(key).digest('hex');
let sql;
async function query(statement,params=[]){
 if(!sql)sql=neon(process.env.OD_DATABASE_URL);
 return sql.query(statement,params,{fetchOptions:{signal:AbortSignal.timeout(9000)}});
}
const token=req=>/(?:^|;\s*)__Host-nosirds=([A-Za-z0-9_-]{43})(?:;|$)/.exec(req.headers.cookie||'')?.[1];
function setCookie(res,value=''){
 res.setHeader('Set-Cookie','__Host-nosirds='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+(value?604800:0));
}
async function current(req){
 const raw=token(req);
 if(!raw)return null;
 const [row]=await query(`SELECT u.id,u.email,s.method,s.issued>now()-interval '10 minutes' AS fresh
 FROM public.od_sessions s JOIN neon_auth."user" u ON u.id=s.uid
 WHERE s.digest=$1 AND s.expires>now() AND u."emailVerified" AND NOT coalesce(u.banned,false)`,[digest(raw)]);
 return row||null;
}
async function open(req,res,id,method){
 const raw=random();
 const [row]=await query(`WITH clean AS (DELETE FROM public.od_sessions WHERE digest=$4 OR expires<=now())
 INSERT INTO public.od_sessions(digest,uid,method)
 SELECT $1,id,$3 FROM neon_auth."user" WHERE id=$2 AND "emailVerified" AND NOT coalesce(banned,false)
 RETURNING uid`,[digest(raw),id,method,digest(token(req)||'')]);
 if(!row)throw Error('expired');
 setCookie(res,raw);
}
async function logout(req,res,all){
 const key=token(req);
 if(key)await query(all?'DELETE FROM public.od_sessions WHERE uid=(SELECT uid FROM public.od_sessions WHERE digest=$1 AND expires>now())':'DELETE FROM public.od_sessions WHERE digest=$1',[digest(key)]);
 setCookie(res);
}
async function wallet(id){
 const read=async()=> (await query('SELECT g.code_hash FROM public.od_wallet_owners o JOIN public.od_access_grants g ON o.grant_id=g.id WHERE o.uid=$1',[id]))[0]?.code_hash;
 const prior=await read();if(prior)return prior;
 // In one statement, so a concurrent first login cannot create an orphan grant.
 const hash=digest(random());
 try{
  await query(`WITH wallet AS (INSERT INTO public.od_access_grants(label,balance,code_hash,expires_at)
  VALUES ('No sirds · profile',0,$2,now()+interval '100 years') RETURNING id)
  INSERT INTO public.od_wallet_owners(uid,grant_id) SELECT $1,id FROM wallet`,[id,hash]);
  return hash;
 }catch(e){if(e.code!=='23505')throw e;return read()}
}
async function studio(req){
 const code=req.headers['x-od-pilot'];
 if(typeof code!=='string'||!code.startsWith('profile:'))return code;
 if(req.headers.origin!==origin)return null;
 const user=await current(req);
 if(!user||code!=='profile:'+user.id)return null;
 const hash=await wallet(user.id);
 return hash?{profileHash:hash}:null;
}
async function admin(req){
 if(req.headers.origin!==origin)return false;
 const user=await current(req);
 return !!(user?.fresh&&user.method==='passkey'&&process.env.OD_ADMIN_EMAIL&&user.email.toLowerCase()===process.env.OD_ADMIN_EMAIL.trim().toLowerCase());
}
module.exports={token,origin,rpID,query,current,random,digest,open,logout,studio,admin};
