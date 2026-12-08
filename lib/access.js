const {createHash,timingSafeEqual,randomBytes}=require('node:crypto');
const configured=()=>Boolean(process.env.OD_SUPABASE_URL&&process.env.OD_SUPABASE_SERVICE_KEY&&String(process.env.OD_ADMIN_CODE||'').length>=24);
const ready=()=>configured()&&process.env.OD_PILOT_ENABLED==='1'&&Boolean(process.env.OPENAI_API_KEY);
const hash=code=>createHash('sha256').update(code).digest('hex');
const validCode=code=>typeof code==='string'&&/^od_[a-f0-9]{48}$/.test(code);
function isAdmin(code){if(!configured()||typeof code!=='string')return false;const a=Buffer.from(code),b=Buffer.from(process.env.OD_ADMIN_CODE);return a.length===b.length&&timingSafeEqual(a,b)}
async function db(path,method='GET',body){const url=String(process.env.OD_SUPABASE_URL||'').replace(/\/$/,'');const k=process.env.OD_SUPABASE_SERVICE_KEY;if(!configured())throw Error('not_configured');const res=await fetch(url+'/rest/v1/'+path,{method,headers:{apikey:k,Authorization:'Bearer '+k,'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(10000)});if(!res.ok)throw Error('database_error');if(res.status===204)return null;return res.json()}
const fields='id,label,balance,expires_at,revoked_at,created_at';
async function check(code){if(!validCode(code))return null;const rows=await db('od_access_grants?select='+fields+'&code_hash=eq.'+hash(code)+'&limit=1');const g=rows[0];return g&&!g.revoked_at&&new Date(g.expires_at)>new Date()?g:nul¶»§q«^