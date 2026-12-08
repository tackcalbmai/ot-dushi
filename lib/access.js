const {createHash,timingSafeEqual,randomBytes}=require('node:crypto');
const configured=()=>Boolean((process.env.OD_DATABASE_URL||(process.env.OD_SUPABASE_URL&&process.env.OD_SUPABASE_SERVICE_KEY))&&String(process.env.OD_ADMIN_CODE||'').length>=24);
const ready=()=>configured()&&process.env.OD_PILOT_ENABLED==='1'&&Boolean(process.env.OPENAI_API_KEY);
const hash=code=>createHash('sha256').update(code).digest('hex');
const validCode=code=>typeof code==='string'&&/^od_[a-f0-9]{48}$/.test(code);
function isAdmin(code){if(!configured()||typeof code!=='string')return false;const a=Buffer.from(code),b=Buffer.from(process.env.OD_ADMIN_CODE);return a.length===b.length&&timingSafeEqual(a,b)}
async function db(path,method='GET',body){if(process.env.OD_DATABASE_URL)return require('./neon-db')(path,method,body);const url=String(process.env.OD_SUPABASE_URL||'').replace(/\/$/,'');const k=process.env.OD_SUPABASE_SERVICE_KEY;if(!configured())throw Error('not_configured');const res=await fetch(url+'/rest/v1/'+path,{method,headers:{apikey:k,Authorization:'Bearer '+k,'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(10000)});if(!res.ok)throw Error('database_error');if(res.status===204)return null;return res.json()}
const fields='id,label,balance,expires_at,revoked_at,created_at';
async function check(code){if(!validCode(code))return null;const rows=await db('od_access_grants?select='+fields+'&code_hash=eq.'+hash(code)+'&limit=1');const g=rows[0];return g&&!g.revoked_at&&new Date(g.expires_at)>new Date()?g:null}
async function reserve(code,credits){if(!validCode(code))return {error:'pilot_code'};let limit=Number(process.env.OD_MONTHLY_CREDIT_LIMIT||10);if(!Number.isInteger(limit)||limit<1||limit>20)limit=10;return db('rpc/od_reserve_generation','POST',{p_hash:hash(code),p_credits:credits,p_monthly_limit:limit})}
async function settle(id,success,usage){return db('rpc/od_settle_generation','POST',{p_id:id,p_success:success,p_usage:usage||null})}
async function list(){return db('od_access_grants?select='+fields+'&order=created_at.desc&limit=200')}
async function create(label,credits,days){if(typeof label!=='string'||!label.trim()||label.trim().length>120||!Number.isInteger(credits)||credits<1||credits>1000||!Number.isInteger(days)||days<1||days>365)throw Error('invalid_request');const code='od_'+randomBytes(24).toString('hex');const rows=await db('od_access_grants?select='+fields,'POST',{label:label.trim(),balance:credits,code_hash:hash(code),expires_at:new Date(Date.now()+days*86400000).toISOString()});return {grant:rows[0],code}}
async function revoke(id){if(typeof id!=='string'||!/^[0-9a-f-]{36}$/i.test(id))throw Error('invalid_request');const rows=await db('od_access_grants?id=eq.'+id+'&select='+fields,'PATCH',{revoked_at:new Date().toISOString()});return rows[0]||null}
const limit=()=>{const n=Number(process.env.OD_MONTHLY_CREDIT_LIMIT||10);return Number.isInteger(n)&&n>=1&&n<=20?n:10};
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s);
const rpc=(name,body)=>db('rpc/'+name,'POST',body);
const availability=async()=>{if(!ready())return {available:false,reason:'not_configured',remaining:0};try{return await rpc('od_service_status',{p_limit:limit()})}catch{return {available:false,reason:'database_error',remaining:0}}};
const wallet=code=>validCode(code)?rpc('od_wallet',{p_hash:hash(code)}):Promise.resolve({error:'pilot_code'});
const start=(code,request,fingerprint)=>!validCode(code)?Promise.resolve({error:'pilot_code'}):!uuid(request)?Promise.resolve({error:'invalid_request'}):rpc('od_start_generation',{p_hash:hash(code),p_request:request,p_fingerprint:fingerprint,p_limit:limit()});
const finish=(id,success,usage,image,error,block=0)=>rpc('od_finish_generation',{p_id:id,p_success:success,p_usage:usage||null,p_image:image||null,p_error:error||null,p_block:block});
const getGeneration=(code,request)=>!validCode(code)?Promise.resolve({error:'pilot_code'}):!uuid(request)?Promise.resolve({error:'invalid_request'}):rpc('od_get_generation',{p_hash:hash(code),p_request:request});
const startOrder=(code,request,plan)=>!validCode(code)?Promise.resolve({error:'pilot_code'}):!uuid(request)?Promise.resolve({error:'invalid_request'}):rpc('od_start_order',{p_hash:hash(code),p_request:request,p_plan:plan,p_limit:limit()});
const bindOrder=(id,session)=>rpc('od_bind_order',{p_order:id,p_session:session});
const creditOrder=(id,session,intent,amount,currency,test)=>rpc('od_credit_order',{p_order:id,p_session:session,p_intent:intent,p_amount:amount,p_currency:currency,p_test:test});
const closeOrder=(id,session,state)=>rpc('od_close_order',{p_order:id,p_session:session,p_state:state});
async function orders(code){const g=await check(code);if(!g)return {error:'pilot_code'};return {orders:await db('od_orders?grant_id=eq.'+g.id+'&select=id,client_request_id,plan,credits,amount,state,stripe_session,created_at,paid_at&order=created_at.desc&limit=20')}}
const resume=()=>db('od_provider_state?id=eq.1','PATCH',{blocked_until:new Date(0).toISOString(),reason:'',updated_at:new Date().toISOString()});
module.exports={configured,ready,check,reserve,settle,isAdmin,list,create,revoke,availability,wallet,start,finish,getGeneration,startOrder,bindOrder,creditOrder,closeOrder,orders,resume,uuid,hash};